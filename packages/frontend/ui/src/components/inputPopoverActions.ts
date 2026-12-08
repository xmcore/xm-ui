export type InputPopoverActionKey = 'paste' | 'copy' | 'clear' | 'pathPicker' | 'expand';

export interface InputPopoverActionItem {
  key: InputPopoverActionKey;
  label: string;
  icon: string;
  disabled?: boolean;
}

export interface ResolveInputPopoverActionsOptions {
  showPaste: boolean;
  showClear: boolean;
  hasValue: boolean;
  pathPicker?: boolean;
  pickerType?: 'file' | 'directory';
  copyable?: boolean;
  copied?: boolean;
  hasCopyTarget?: boolean;
  expandable?: boolean;
}

/**
 * 纯函数：计算激活输入框后悬浮弹窗内需要展示的功能列表项。
 * 无任何可用操作时返回空数组，调用方据此不激活弹窗。
 */
export function resolveInputPopoverActions(opts: ResolveInputPopoverActionsOptions): InputPopoverActionItem[] {
  const items: InputPopoverActionItem[] = [];

  if (opts.showPaste) {
    items.push({ key: 'paste', label: '粘贴', icon: 'i-carbon-paste' });
  }

  if (opts.copyable) {
    items.push({
      key: 'copy',
      label: opts.copied ? '已复制' : '复制',
      icon: opts.copied ? 'i-carbon-checkmark' : 'i-carbon-copy',
      disabled: !(opts.hasCopyTarget ?? opts.hasValue),
    });
  }

  if (opts.showClear && opts.hasValue) {
    items.push({ key: 'clear', label: '清空', icon: 'i-carbon-close' });
  }

  if (opts.pathPicker) {
    items.push({
      key: 'pathPicker',
      label: opts.pickerType === 'file' ? '选择文件' : '选择目录',
      icon: opts.pickerType === 'file' ? 'i-carbon-document' : 'i-carbon-folder',
    });
  }

  if (opts.expandable) {
    items.push({ key: 'expand', label: '展开编辑', icon: 'i-carbon-launch' });
  }

  return items;
}
