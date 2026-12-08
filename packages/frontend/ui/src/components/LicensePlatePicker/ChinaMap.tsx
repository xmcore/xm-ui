import { createMemo, For, Show } from 'solid-js';
import { CHINA_MAP_PROVINCES } from '../../data/china-map-shapes';

const CHINA_PROVINCE_CENTROIDS_CACHE = new Map<string, { x: number; y: number }>();

const PROVINCE_TEXT_OFFSETS: Record<string, { dx: number; dy: number }> = {
  '15': { dx: -35, dy: 15 },
  '62': { dx: 18, dy: -5 },
  '46': { dx: 0, dy: -6 },
  '81': { dx: 6, dy: 5 },
  '82': { dx: -6, dy: 5 },
  '44': { dx: -2, dy: 4 },
  '33': { dx: 3, dy: 0 },
  '32': { dx: 5, dy: 0 },
};

function getPathCentroid(code: string, pathStr: string): { x: number; y: number } {
  const cached = CHINA_PROVINCE_CENTROIDS_CACHE.get(code);
  if (cached) return cached;
  const matches = pathStr.match(/-?\d+(\.\d+)?/g);
  if (!matches || matches.length < 2) return { x: 400, y: 300 };
  let sumX = 0;
  let sumY = 0;
  let count = 0;
  for (let i = 0; i < matches.length - 1; i += 2) {
    const x = parseFloat(matches[i]);
    const y = parseFloat(matches[i + 1]);
    if (!Number.isNaN(x) && !Number.isNaN(y)) {
      sumX += x;
      sumY += y;
      count += 1;
    }
  }
  const base = count === 0 ? { x: 400, y: 300 } : { x: sumX / count, y: sumY / count };
  const offset = PROVINCE_TEXT_OFFSETS[code] || { dx: 0, dy: 0 };
  const finalPos = { x: base.x + offset.dx, y: base.y + offset.dy };
  CHINA_PROVINCE_CENTROIDS_CACHE.set(code, finalPos);
  return finalPos;
}

interface ChinaMapProps {
  selectedProvCode: string;
  themeClasses: () => { mapPath: string; mapPathActive: string };
  hoveredProv: { name: string; short: string } | null;
  setHoveredProv: (val: { name: string; short: string } | null) => void;
  handleProvinceSelect: (code: string, short: string) => void;
}

export function ChinaMap(props: ChinaMapProps) {
  return (
    <div class="relative h-[240px] bg-[#f9fafb] rounded-xl overflow-hidden flex flex-col gap-1 p-2 border border-gray-200">
      <div class="flex justify-between items-center px-1">
        <span class="text-[11px] font-semibold text-gray-500 flex items-center gap-1">
          <span class="i-carbon-map text-xs" />
          全国地图（点击省份选择城市代号）
        </span>
      </div>
      <div class="flex-1 flex items-center justify-center min-h-0">
        <svg viewBox="0 0 800 600" class="w-full h-full max-h-[205px] transition-all duration-200">
          <For keyed={false} each={CHINA_MAP_PROVINCES}>
            {(prov) => {
              const centroid = createMemo(() => getPathCentroid(prov().code, prov().path));
              const isActive = createMemo(() => props.selectedProvCode === prov().code);
              return (
                <g class="group/prov">
                  <path
                    d={prov().path}
                    class={`transition-all duration-150 cursor-pointer ${isActive() ? props.themeClasses().mapPathActive : props.themeClasses().mapPath}`}
                    onMouseEnter={() => props.setHoveredProv({ name: prov().name, short: prov().short })}
                    onMouseLeave={() => props.setHoveredProv(null)}
                    onClick={() => props.handleProvinceSelect(prov().code, prov().short)}
                  />
                  <text
                    x={centroid().x}
                    y={centroid().y}
                    text-anchor="middle"
                    dominant-baseline="central"
                    class={`text-[18px] font-bold pointer-events-none select-none transition-all duration-150 ${isActive() ? 'fill-white font-extrabold text-[21px]' : 'fill-gray-600 opacity-85'}`}
                  >
                    {prov().short}
                  </text>
                </g>
              );
            }}
          </For>
        </svg>
      </div>
      <Show when={props.hoveredProv}>
        <div class="absolute bottom-2.5 left-2.5 bg-gray-900 text-white text-[11px] px-2 py-1 rounded-md flex items-center gap-1 pointer-events-none shadow-sm">
          <span class="font-bold text-[var(--brand)]">{props.hoveredProv?.short}</span>
          <span class="opacity-60">|</span>
          <span>{props.hoveredProv?.name}</span>
        </div>
      </Show>
    </div>
  );
}
