import { For } from '../../utils/solidCompat';
import { FieldMapping } from './types';
import { Select } from '../Select';
interface MappingSectionProps {
  mappings: FieldMapping[];
  systemFields: { value: string; label: string }[];
  updateMapping: (index: number, systemField: string) => void;
}

export function MappingSection(props: MappingSectionProps) {
  return (
    <div class="border border-[var(--border)] rounded-xl overflow-hidden divide-y divide-[var(--border)]">
      <div class="grid grid-cols-2 p-3 bg-[rgba(255,255,255,0.05)] font-600 text-xs text-[var(--text-secondary)]">
        <span>上传文件中的列名</span>
        <span>映射到的系统字段</span>
      </div>
      <For keyed={false} each={props.mappings}>
        {(mapping, i) => (
          <div class="grid grid-cols-2 p-3 items-center gap-4 text-xs">
            <div class="flex items-center gap-2">
              <span class="w-2 h-2 rounded-full bg-[var(--brand)]" />
              <span class="font-500 text-[var(--text-primary)]">{mapping().fileField}</span>
            </div>
            <div class="w-full">
              <Select
                value={mapping().systemField}
                onChange={(val) => props.updateMapping(i, val)}
                options={props.systemFields}
              />
            </div>
          </div>
        )}
      </For>
    </div>
  );
}
