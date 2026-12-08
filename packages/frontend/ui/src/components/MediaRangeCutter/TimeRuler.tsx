import { type Component, For } from 'solid-js';
import { formatDuration } from './helpers';

interface TimeRulerProps {
  totalDuration: number;
  zoom?: number;
}

export const TimeRuler: Component<TimeRulerProps> = (props) => {
  // 根据缩放倍率动态增加刻度密度：放大时刻度更细致
  const stepCount = () => {
    const z = Math.max(1, props.zoom ?? 1);
    return Math.round(6 * z);
  };

  const marks = () => {
    const total = Math.max(1, props.totalDuration);
    const count = stepCount();
    return Array.from({ length: count + 1 }, (_, i) => {
      const sec = (i / count) * total;
      const pct = (i / count) * 100;
      // 逢大刻度显示时间，小刻度仅显示线
      const isMajor = i % Math.max(1, Math.round(count / 6)) === 0 || i === count;
      return { sec, pct, label: formatDuration(sec), isMajor };
    });
  };

  return (
    <div class="relative w-full h-5 mt-1 select-none pointer-events-none">
      {/* 刻度底线 */}
      <div class="absolute top-0 left-0 right-0 h-[1px] bg-gray-200" />

      {/* 刻度线与时间文字 */}
      <For each={marks()} keyed={false}>
        {(mark) => (
          <div
            class="absolute top-0 flex flex-col items-center -translate-x-1/2"
            style={{ left: `${mark().pct}%` }}
          >
            <div
              class={['w-[1px]', { 'h-2 bg-gray-400': mark().isMajor, 'h-1 bg-gray-200': !mark().isMajor }]}
            />
            <span
              class={[
                'font-mono mt-0.5 leading-none',
                {
                  'text-[9px] text-gray-400 font-medium': mark().isMajor,
                  'text-[8px] text-gray-300 hidden sm:block': !mark().isMajor
                }
              ]}
            >
              {mark().label}
            </span>
          </div>
        )}
      </For>
    </div>
  );
};
