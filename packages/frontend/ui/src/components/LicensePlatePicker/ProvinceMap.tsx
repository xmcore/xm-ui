import { createMemo, For, Show } from 'solid-js';
import { PLATE_RULES } from '../../data/plate-rules';
import type { CityGeoFeature } from './types';

interface ProvinceMapProps {
  provinceShort: string;
  selectedProvCode: string;
  citySelectMode: 'map' | 'list';
  setCitySelectMode: (m: 'map' | 'list') => void;
  setViewMode: (v: 'china' | 'province') => void;
  hoveredCity: { name: string; letter: string } | null;
  setHoveredCity: (val: { name: string; letter: string } | null) => void;
  loadingCities: boolean;
  provinceCities: CityGeoFeature[];
  cityLetter: string;
  handleCitySelect: (letter: string) => void;
  disabled?: boolean;
  themeClasses: () => { mapPath: string };
}

export function ProvinceMap(props: ProvinceMapProps) {
  const currentCities = () => PLATE_RULES[props.selectedProvCode] || [];

  return (
    <div class="relative w-full h-[240px] bg-[#f9fafb] rounded-xl overflow-hidden flex flex-col items-center justify-center p-3 border border-gray-200">
      <div class="absolute top-3 left-3 text-[11px] font-semibold text-gray-600 flex items-center gap-1.5 pointer-events-none z-10">
        <span class="i-carbon-map text-xs text-[var(--brand)]" />
        <Show
          when={props.hoveredCity}
          fallback={<span>【{props.provinceShort}】{props.citySelectMode === 'map' ? '地图点选' : '列表点选'}</span>}
        >
          <span class="text-[var(--brand)] font-bold">
            {props.hoveredCity?.name} ({props.hoveredCity?.letter})
          </span>
        </Show>
      </div>

      <div class="absolute top-2 right-2.5 flex items-center gap-1.5 z-10">
        <Show when={currentCities().length > 1}>
          <button
            type="button"
            title={props.citySelectMode === 'map' ? '切换为列表展示' : '切换为地图展示'}
            onClick={() => props.setCitySelectMode(props.citySelectMode === 'map' ? 'list' : 'map')}
            class="bg-white hover:bg-[var(--brand)] hover:text-white p-1.5 rounded-lg text-xs transition-colors cursor-pointer border border-gray-200 flex items-center justify-center"
          >
            <span class={props.citySelectMode === 'map' ? 'i-carbon-list' : 'i-carbon-map'} />
          </button>
        </Show>

        <button
          type="button"
          onClick={() => props.setViewMode('china')}
          class="bg-white hover:bg-[var(--brand)] hover:text-white px-2.5 py-1 rounded-lg text-[11px] font-medium flex items-center gap-1 transition-colors cursor-pointer border border-gray-200"
        >
          <span class="i-carbon-arrow-left text-xs" />
          返回全国
        </button>
      </div>

      <Show
        when={props.citySelectMode === 'map'}
        fallback={
          <div class="w-full h-full overflow-y-auto mt-8 pr-1 flex flex-wrap gap-1.5 content-start justify-center custom-scrollbar">
            <For keyed={false} each={currentCities()}>
              {(city) => {
                const isActive = createMemo(() => props.cityLetter === city().letter);
                return (
                  <button
                    type="button"
                    disabled={props.disabled}
                    onClick={() => props.handleCitySelect(city().letter)}
                    class={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors flex items-center gap-1 border shrink-0 cursor-pointer ${
                      isActive()
                        ? 'bg-[var(--brand)] text-white border-[var(--brand)]'
                        : 'bg-white hover:bg-gray-50 text-gray-800 border-gray-200'
                    }`}
                  >
                    <span
                      class={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold ${
                        isActive() ? 'bg-[rgba(255,255,255,0.2)] text-white' : 'bg-[var(--brand-10)] text-[var(--brand)]'
                      }`}
                    >
                      {city().letter}
                    </span>
                    <span>{city().cityName}</span>
                  </button>
                );
              }}
            </For>
          </div>
        }
      >
        <Show
          when={!props.loadingCities}
          fallback={
            <div class="flex flex-col items-center justify-center gap-2 h-full mt-6 text-xs text-gray-500">
              <span class="i-carbon-progress-bar-round text-xl text-[var(--brand)] animate-spin" />
              <span>正在加载【{props.provinceShort}】市级轮廓...</span>
            </div>
          }
        >
          <div class="w-full h-full mt-7 flex items-center justify-center p-0.5 relative">
            <svg viewBox="0 0 100 100" class="w-full h-full max-h-[200px]">
              <For keyed={false} each={props.provinceCities}>
                {(city) => {
                  const isActive = createMemo(() => props.cityLetter === city().letter);
                  return (
                    <g class="group/city">
                      <path
                        d={city().path}
                        class={`transition-all duration-150 cursor-pointer ${
                          isActive()
                            ? 'fill-[var(--brand)] stroke-[var(--brand)] stroke-[0.5]'
                            : `${props.themeClasses().mapPath} stroke-[0.4]`
                        }`}
                        onMouseEnter={() => props.setHoveredCity({ name: city().name, letter: city().letter })}
                        onMouseLeave={() => props.setHoveredCity(null)}
                        onClick={() => props.handleCitySelect(city().letter)}
                      >
                        <title>{city().name} ({city().letter})</title>
                      </path>
                      <text
                        x={city().textX}
                        y={city().textY}
                        text-anchor="middle"
                        dominant-baseline="central"
                        class={`text-[4px] font-bold pointer-events-none select-none ${
                          isActive() ? 'fill-white font-extrabold text-[4.5px]' : 'fill-gray-600'
                        }`}
                      >
                        {city().name.replace(/市|自治州|地区|盟|特别行政区/g, '')}
                        <tspan font-weight="normal" opacity="0.8" dx="0.8">
                          {city().letter}
                        </tspan>
                      </text>
                    </g>
                  );
                }}
              </For>
            </svg>
          </div>
        </Show>
      </Show>
    </div>
  );
}
