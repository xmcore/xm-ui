import { Show, JSX } from '../utils/solidCompat';
import { Dialog } from './Dialog';
import { Button } from './Button';
import { Textarea } from './Textarea';

export interface InputExpandModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  label?: string | JSX.Element;
  value: string;
  onValueChange: (val: string) => void;
  onConfirm: () => void;
  placeholder?: string;
  maxLength?: number;
  tip?: string;
  rows?: number;
}

export function InputExpandModal(props: InputExpandModalProps) {
  return (
    <Show when={props.open}>
      <Dialog
        open={props.open}
        onClose={props.onClose}
        title={props.title || (typeof props.label === 'string' ? `编辑${props.label}` : '编辑长文本内容')}
        width="580px"
        footer={
          <div class="flex items-center justify-between w-full">
            <span class="text-xs text-[var(--text-muted,#94a3b8)]">
              {props.value.length} {props.maxLength ? `/ ${props.maxLength}` : '字符'}
              <span class="ml-1.5 opacity-70 hidden sm:inline">(可按 Ctrl+Enter 快速完成)</span>
            </span>
            <div class="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={props.onClose}>取消</Button>
              <Button variant="primary" size="sm" onClick={props.onConfirm} icon="i-carbon-checkmark">完成编辑</Button>
            </div>
          </div>
        }
      >
        <div class="flex flex-col gap-2 py-1">
          <Show when={props.tip}>
            <div class="text-[11px] text-[var(--text-muted,#6b7280)] mb-0.5">
              {props.tip}
            </div>
          </Show>
          <Textarea
            value={props.value}
            onInput={(val: string) => props.onValueChange(val)}
            placeholder={props.placeholder || '在此输入详细长文案，支持多行排版...'}
            maxLength={props.maxLength}
            rows={props.rows || 8}
            class="w-full text-sm leading-relaxed"
            autosize={false}
            onKeyDown={(e: KeyboardEvent) => {
              if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                e.preventDefault();
                props.onConfirm();
              }
            }}
          />
        </div>
      </Dialog>
    </Show>
  );
}
