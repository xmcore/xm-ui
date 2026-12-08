import { Show } from 'solid-js';
import type { JSX } from '@solidjs/web';

export interface SettingCardProps {
  /** 头部图标 Class（如 i-carbon-screen） */
  icon?: string;
  /** 卡片主标题 */
  title: string | JSX.Element;
  /** 卡片副标题或说明 */
  subtitle?: string | JSX.Element;
  /** 右上角操作区 */
  extra?: JSX.Element;
  /** 卡片内容（通常为一组 SettingRow） */
  children: JSX.Element;
  /** 自定义外层 Class */
  class?: string;
}

export interface SettingRowProps {
  /** 设置项主标题 */
  title: string | JSX.Element;
  /** 设置项辅助描述 */
  description?: string | JSX.Element;
  /** 左侧可选小图标 */
  icon?: string;
  /** 右侧控件（Switch、Slider、Button、Select 等） */
  children?: JSX.Element;
  /** 是否隐藏分割线（默认 false） */
  divider?: boolean;
  /** 是否禁用 */
  disabled?: boolean;
  /** 点击整行的回调（可选） */
  onClick?: () => void;
  /** 自定义行 Class */
  class?: string;
}

/**
 * SettingCard — 全生态统一设置卡片零件
 * 锁定纯净浅色、精致圆角与连贯边距，消除任何样式割裂
 */
export function SettingCard(props: SettingCardProps) {
  return (
    <div class={`bg-white rounded-2xl border border-gray-100 p-3 md:p-4 shadow-xs transition-shadow duration-200 ${props.class || ''}`}>
      {/* 卡片头部 */}
      <div class="flex items-center justify-between gap-2 pb-2 mb-0.5 border-b border-gray-100">
        <div class="flex items-center gap-2.5 min-w-0">
          <Show when={props.icon}>
            <div
              class="w-6 h-6 rounded-lg flex items-center justify-center shrink-0 text-brand"
              style={{
                'background-color': 'rgba(var(--brand-rgb, 7, 193, 96), 0.1)',
                'color': 'var(--brand, #07c160)',
              }}
            >
              <div class={`${props.icon} text-sm`} />
            </div>
          </Show>
          <div class="min-w-0 flex-1">
            <h3
              class="text-xs font-bold text-gray-800 tracking-tight leading-tight truncate"
              title={typeof props.title === 'string' ? props.title : undefined}
            >
              {props.title}
            </h3>
            <Show when={props.subtitle}>
              <p class="text-[10px] text-gray-400 mt-0.5 leading-normal truncate">
                {props.subtitle}
              </p>
            </Show>
          </div>
        </div>
        <Show when={props.extra}>
          <div class="shrink-0 flex items-center gap-2">
            {props.extra}
          </div>
        </Show>
      </div>

      {/* 设置项列表容器 */}
      <div class="flex flex-col">
        {props.children}
      </div>
    </div>
  );
}

/**
 * SettingRow — 设置项行组件
 * 具备精致平滑的圆角 hover 高光，消除直角矩形违和感
 */
export function SettingRow(props: SettingRowProps) {
  return (
    <div
      onClick={() => {
        if (!props.disabled && props.onClick) props.onClick();
      }}
      class={`flex items-center justify-between gap-3 px-2.5 py-2.5 -mx-2.5 rounded-xl transition-colors duration-150 ${
        props.disabled ? 'opacity-50 cursor-not-allowed' : props.onClick ? 'cursor-pointer' : ''
      } hover:bg-[rgba(var(--brand-rgb,7,193,96),0.04)] ${
        props.divider !== false ? 'border-b border-gray-50 last:border-b-0' : ''
      } ${props.class || ''}`}
    >
      <div class="flex items-center gap-2.5 min-w-0 flex-1 pr-2">
        <Show when={props.icon}>
          <div class={`${props.icon} text-sm text-gray-400 shrink-0`} />
        </Show>
        <div class="min-w-0 flex-1">
          <div class="text-xs font-medium text-gray-800 leading-tight">
            {props.title}
          </div>
          <Show when={props.description}>
            <div class="text-[11px] text-gray-400 mt-0.5 leading-snug">
              {props.description}
            </div>
          </Show>
        </div>
      </div>

      <Show when={props.children}>
        <div class="shrink-0 flex items-center justify-end">
          {props.children}
        </div>
      </Show>
    </div>
  );
}

export default SettingCard;
