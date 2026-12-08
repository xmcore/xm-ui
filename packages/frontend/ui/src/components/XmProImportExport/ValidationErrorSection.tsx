import { For, Show } from '../../utils/solidCompat';
import { ValidationErrorRow } from './types';
import { Input } from '../Input';
interface ValidationErrorSectionProps {
  validationErrors: ValidationErrorRow[];
  editingCell: { rowId: number; field: 'name' | 'email' | 'phone' } | null;
  setEditingCell: (val: { rowId: number; field: 'name' | 'email' | 'phone' } | null) => void;
  handleCellEdit: (rowId: number, field: 'name' | 'email' | 'phone', value: string) => void;
}

export function ValidationErrorSection(props: ValidationErrorSectionProps) {
  return (
    <div class="border border-[var(--border)] rounded-xl overflow-x-auto">
      <table class="w-full text-xs text-left border-collapse min-w-[500px]">
        <thead>
          <tr class="bg-[rgba(255,255,255,0.05)] border-b border-[var(--border)] text-[var(--text-secondary)] font-600">
            <th class="p-3">姓名</th>
            <th class="p-3">电子邮箱</th>
            <th class="p-3">手机号码</th>
            <th class="p-3 text-rose-400">异常说明</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-[var(--border)]">
          <For keyed={false} each={props.validationErrors}>
            {(row) => (
              <tr class="hover:bg-[rgba(255,255,255,0.05)] transition-colors">
                <td
                  class="p-3 cursor-pointer select-none"
                  onDblClick={() => props.setEditingCell({ rowId: row().id, field: 'name' })}
                >
                  <Show
                    when={props.editingCell?.rowId === row().id && props.editingCell?.field === 'name'}
                    fallback={<span>{row().name}</span>}
                  >
                    <Input
                      value={row().name}
                      onBlur={(e) => props.handleCellEdit(row().id, 'name', e.currentTarget.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') props.handleCellEdit(row().id, 'name', e.currentTarget.value)
                      }}
                      autoFocus
                      size="sm"
                    />
                  </Show>
                </td>

                <td
                  class={`p-3 cursor-pointer select-none ${row().email.includes('@') ? '' : 'text-rose-400 bg-[rgba(244,63,94,0.05)]'}`}
                  onDblClick={() => props.setEditingCell({ rowId: row().id, field: 'email' })}
                >
                  <Show
                    when={props.editingCell?.rowId === row().id && props.editingCell?.field === 'email'}
                    fallback={<span>{row().email}</span>}
                  >
                    <Input
                      value={row().email}
                      onBlur={(e) => props.handleCellEdit(row().id, 'email', e.currentTarget.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') props.handleCellEdit(row().id, 'email', e.currentTarget.value)
                      }}
                      autoFocus
                      size="sm"
                    />
                  </Show>
                </td>

                <td
                  class={`p-3 cursor-pointer select-none ${row().phone.length === 11 ? '' : 'text-rose-400 bg-[rgba(244,63,94,0.05)]'}`}
                  onDblClick={() => props.setEditingCell({ rowId: row().id, field: 'phone' })}
                >
                  <Show
                    when={props.editingCell?.rowId === row().id && props.editingCell?.field === 'phone'}
                    fallback={<span>{row().phone}</span>}
                  >
                    <Input
                      value={row().phone}
                      onBlur={(e) => props.handleCellEdit(row().id, 'phone', e.currentTarget.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') props.handleCellEdit(row().id, 'phone', e.currentTarget.value)
                      }}
                      autoFocus
                      size="sm"
                    />
                  </Show>
                </td>

                <td class="p-3 text-rose-400 font-500">{row().error || <span class="text-emerald-400">已修复</span>}</td>
              </tr>
            )}
          </For>
        </tbody>
      </table>
    </div>
  );
}
