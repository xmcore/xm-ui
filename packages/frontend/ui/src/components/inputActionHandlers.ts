import { openNativePathPicker } from './InputPathPicker';
import {
  copyTextToClipboard,
  dispatchInputValueUpdate,
  dispatchSmartInputEvent,
  type InputProps,
} from './Input.helpers';
import { readClipboardInsert } from './inputClipboard';
import { toast } from './Toast';

export interface InputActionContext {
  props: InputProps;
  getRef: () => HTMLInputElement | undefined;
  normalizedValue: () => string | undefined;
  valueDraft: { write: (raw: string) => void; markClean: () => void };
  setLocalHasValue: (has: boolean) => void;
  setCopied: (copied: boolean) => void;
  shapeValue: (raw: string) => string;
}

/** 创建 Input 的复制、粘贴、清空、原生路径选择与长文本回填处理器 */
export function createInputActionHandlers(ctx: InputActionContext) {
  const handleCopy = async (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const localRef = ctx.getRef();
    const textToCopy =
      ctx.props.copyText ??
      (ctx.normalizedValue() !== undefined
        ? String(ctx.normalizedValue())
        : (localRef?.value ?? ''));
    if (!textToCopy) return;
    const success = await copyTextToClipboard(textToCopy);
    if (success) {
      ctx.setCopied(true);
      if (ctx.props.copyTooltip !== false) {
        toast.success(typeof ctx.props.copyTooltip === 'string' ? ctx.props.copyTooltip : '已复制到剪贴板');
      }
      ctx.props.onCopy?.(textToCopy);
      setTimeout(() => ctx.setCopied(false), 2000);
    } else {
      toast.error('复制失败，请手动选择复制');
    }
  };

  const handlePaste = async (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const localRef = ctx.getRef();
    const nextVal = await readClipboardInsert(localRef, ctx.shapeValue);
    if (nextVal == null || !localRef) return;
    if (ctx.props.value !== undefined) ctx.valueDraft.write(nextVal);
    ctx.setLocalHasValue(nextVal.length > 0);
    const syntheticEvt = { currentTarget: localRef, target: localRef } as any;
    dispatchSmartInputEvent(ctx.props.onInput, syntheticEvt, nextVal);
    dispatchSmartInputEvent(ctx.props.onChange, syntheticEvt, nextVal);
  };

  const handleClear = () => {
    const localRef = ctx.getRef();
    if (localRef) {
      localRef.value = '';
      if (ctx.props.value !== undefined) {
        ctx.valueDraft.write('');
        ctx.valueDraft.markClean();
      }
      ctx.setLocalHasValue(false);
      const syntheticEvt = { currentTarget: localRef, target: localRef } as any;
      dispatchSmartInputEvent(ctx.props.onInput, syntheticEvt, '');
      dispatchSmartInputEvent(ctx.props.onChange, syntheticEvt, '');
    }
    ctx.props.onClear?.();
  };

  const handlePathPick = async () => {
    const localRef = ctx.getRef();
    let path: string | null = null;
    if (ctx.props.customPathPicker) {
      path = await ctx.props.customPathPicker();
    } else {
      const currentVal = String(ctx.normalizedValue() ?? localRef?.value ?? '');
      path = await openNativePathPicker(ctx.props.pickerType !== 'file', currentVal);
    }
    if (path) {
      if (ctx.props.value !== undefined) {
        ctx.valueDraft.write(path);
        ctx.valueDraft.markClean();
      }
      dispatchInputValueUpdate(localRef, path, {
        onInput: ctx.props.onInput,
        onChange: ctx.props.onChange,
      });
      ctx.setLocalHasValue(true);
      ctx.props.onPathPick?.(path);
    }
  };

  return { handleCopy, handlePaste, handleClear, handlePathPick };
}
