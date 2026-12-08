import { Component, Show } from 'solid-js';
import { Button } from './Button';
import { IconButton } from './IconButton';
import { Input } from './Input';

export interface EditorFindBarProps {
  open: boolean;
  findQuery: string;
  setFindQuery: (val: string) => void;
  replaceQuery: string;
  setReplaceQuery: (val: string) => void;
  onReplaceOne?: () => void;
  onReplaceAll?: () => void;
  onClose?: () => void;
  class?: string;
}

/**
 * EditorFindBar — IDE 级通用查找与替换悬浮工具条
 * 支持关键词即时搜索过滤、单项替换、全量全局替换与快捷关闭
 * 单文件严格 ≤ 300 行死锁
 */
export const EditorFindBar: Component<EditorFindBarProps> = (props) => {
  return (
    <Show when={props.open}>
      <div class={`p-2.5 bg-[#f9fafb] border-b border-[#e5e7eb] flex items-center gap-2 shrink-0 flex-wrap ${props.class || ''}`}>
        <div class="w-48">
          <Input
            value={props.findQuery}
            onInput={(e) => props.setFindQuery(e.target.value)}
            placeholder="查找内容..."
            size="sm"
            prefixIcon="i-carbon-search"
            clearable={true}
          />
        </div>
        <div class="w-48">
          <Input
            value={props.replaceQuery}
            onInput={(e) => props.setReplaceQuery(e.target.value)}
            placeholder="替换为..."
            size="sm"
            prefixIcon="i-carbon-renew"
            clearable={true}
          />
        </div>
        <Show when={props.onReplaceOne}>
          <Button size="sm" variant="secondary" onClick={props.onReplaceOne}>
            替换当前
          </Button>
        </Show>
        <Show when={props.onReplaceAll}>
          <Button size="sm" variant="primary" onClick={props.onReplaceAll}>
            全量替换
          </Button>
        </Show>
        <Show when={props.onClose}>
          <IconButton
            icon="i-carbon-close"
            size="sm"
            onClick={props.onClose}
            title="关闭查找替换 (Esc)"
          />
        </Show>
      </div>
    </Show>
  );
};
