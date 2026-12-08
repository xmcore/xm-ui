import { createEffect, onSettled } from 'solid-js';
import { Textarea } from '../Textarea';

interface WechatBubbleEditorProps {
  value: string;
  focus?: boolean;
  onInput: (value: string) => void;
  /** 正文超出当前气泡时回传内容高度，由气泡决定是否长高 */
  onGrow?: (contentHeight: number) => void;
}

/** 气泡内就地改字。光标停在文末；只有内容真正多出来才加高。 */
export function WechatBubbleEditor(props: WechatBubbleEditorProps) {
  let area: HTMLTextAreaElement | undefined;
  let seen = false;

  const placeCaret = () => {
    if (!props.focus || !area) return;
    area.focus();
    const end = area.value.length;
    try {
      area.setSelectionRange(end, end);
    } catch {
      /* 未聚焦时不能设选区 */
    }
  };

  const growIfNeeded = () => {
    const el = area;
    if (!el || el.scrollHeight <= el.clientHeight + 2) return;
    props.onGrow?.(el.scrollHeight);
  };

  onSettled(() => {
    placeCaret();
    seen = true;
  });

  createEffect(
    () => props.value,
    () => {
      if (!seen) return;
      const id = requestAnimationFrame(growIfNeeded);
      return () => cancelAnimationFrame(id);
    },
  );

  return (
    <Textarea
      bare
      rows={1}
      ref={(el: HTMLTextAreaElement) => {
        area = el;
      }}
      value={props.value}
      onInput={(val: string) => props.onInput(val)}
      onClick={(e: MouseEvent) => e.stopPropagation()}
    />
  );
}
