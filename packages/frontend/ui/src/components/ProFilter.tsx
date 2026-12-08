import { createEffect, Component, For, Show, createSignal, createMemo, createTrackedEffect } from '../utils/solidCompat';
import { Input } from './Input';
import { Select } from './Select';
import { Button } from './Button';
import { DatePicker } from './DatePicker';
export type FilterType = 'input' | 'select' | 'date-range';

export interface FilterField {
  type: FilterType;
  key: string;             // 用作 input 或 select 的传参 key, 当 type='date-range' 且没指定 startKey/endKey 时的基础名
  label?: string;          // 选填项标签
  placeholder?: string;
  options?: { label: string; value: string | number }[] | (() => { label: string; value: string | number }[]); // for type='select'
  defaultValue?: any;
  startKey?: string;       // 特殊：用于 date-range 的起止时间参数 key
  endKey?: string;         // 特殊：用于 date-range 的起止时间参数 key
}

export interface ProFilterProps {
  fields: FilterField[];
  onSearch: (values: Record<string, any>) => void;
  onReset?: () => void;
  class?: string;
}

export const ProFilter: Component<ProFilterProps> = (props) => {
  // 维护表单状态
  const [form, setForm] = createSignal<Record<string, any>>({});

  // 初始赋值
  createTrackedEffect(() => {
    const initial: Record<string, any> = {};
    props.fields.forEach(f => {
      if (f.defaultValue !== undefined) {
        if (f.type === 'date-range' && Array.isArray(f.defaultValue)) {
          const sKey = f.startKey || `${f.key}_start`;
          const eKey = f.endKey || `${f.key}_end`;
          initial[sKey] = f.defaultValue[0];
          initial[eKey] = f.defaultValue[1];
        } else {
          initial[f.key] = f.defaultValue;
        }
      }
    });
    setForm(initial);
  });

  const handleSearch = (e?: Event) => {
    if (e) e.preventDefault();
    props.onSearch(form());
  };

  const handleReset = () => {
    setForm({});
    if (props.onReset) {
      props.onReset();
    } else {
      props.onSearch({});
    }
  };

  const updateField = (key: string, val: any) => {
    setForm(prev => ({ ...prev, [key]: val }));
  };

  return (
    <form class={`xm-pro-filter bg-[var(--bg-card,#fff)] p-3 rounded-xl border border-[var(--border,#e5e7eb)] mb-4 ${props.class || ''}`} onSubmit={handleSearch}>
      <div class="flex items-end gap-3 w-full">
        <For keyed={false} each={props.fields}>
          {(field) => {
            const selectOpts = createMemo(() => {
              const resolvedOpts = typeof field().options === 'function' ? field().options() : field().options;
              return (resolvedOpts || []).map(o => ({ ...o, value: String(o.value) }));
            });
            const sKey = createMemo(() => field().startKey || `${field().key}_start`);
            const eKey = createMemo(() => field().endKey || `${field().key}_end`);

            return (
              <div 
                class="flex flex-col gap-1 shrink" 
                style={{ width: field().type === 'date-range' ? '220px' : field().type === 'select' ? '100px' : '180px' }}
              >
                <Show when={field().type === 'input'}>
                  <Input
                    label={field().label}
                    placeholder={field().placeholder || '搜索...'}
                    value={form()[field().key] || ''}
                    onInput={(e) => updateField(field().key, e.currentTarget.value)}
                  />
                </Show>
                <Show when={field().type === 'select'}>
                  <Select
                    label={field().label}
                    placeholder={field().placeholder || '全部'}
                    options={selectOpts()}
                    value={form()[field().key] || ''}
                    onChange={(val) => updateField(field().key, val)}
                  />
                </Show>
                <Show when={field().type === 'date-range'}>
                  <div class="flex flex-col gap-1.5">
                    <Show when={field().label}>
                      <label class="text-xs font-500 text-[var(--text-secondary)] ml-0.5">{field().label}</label>
                    </Show>
                    <div class="flex items-center gap-2">
                      <DatePicker
                        value={form()[sKey()] || ''}
                        onChange={(v) => updateField(sKey(), v)}
                        class="flex-1 min-w-0"
                      />
                      <span class="text-[var(--text-muted)]">-</span>
                      <DatePicker
                        value={form()[eKey()] || ''}
                        onChange={(v) => updateField(eKey(), v)}
                        class="flex-1 min-w-0"
                      />
                    </div>
                  </div>
                </Show>
              </div>
            );
          }}
        </For>
        
        {/* 操作区 */}
        <div class="flex items-center gap-2 ml-auto shrink-0">
          <Button type="button" variant="outline" onClick={handleReset} size="sm">重置</Button>
          <Button type="submit" variant="primary" size="sm">查询</Button>
        </div>
      </div>
    </form>
  );
}
