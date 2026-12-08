import { Component, Show } from 'solid-js';
import type { JSX } from '@solidjs/web';

export type FileDropTheme = 'blue' | 'cyan' | 'emerald' | 'purple';

export interface UniversalFileDropOverlayProps {
  /** 拖拽状态（支持 boolean 或 Accessor） */
  isDragging: boolean | (() => boolean);
  /** 主引导文案 */
  text?: string;
  /** 副标题或支持格式说明文案 */
  subText?: string;
  /** 图标 Class (如 i-carbon-upload, i-carbon-cloud-download) */
  icon?: string;
  /** 配色主题，默认 'blue' */
  theme?: FileDropTheme;
  /** 外层容器自定义样式 Class */
  class?: string;
  /** 药丸徽章自定义样式 Class */
  badgeClass?: string;
  /** 子元素（若希望作为包裹容器时使用） */
  children?: JSX.Element;
}

const THEME_STYLES: Record<
  FileDropTheme,
  {
    bg: string;
    border: string;
    badgeBorder: string;
    text: string;
    subText: string;
  }
> = {
  blue: {
    bg: 'bg-[rgba(37,99,235,0.08)]',
    border: 'border-[rgba(37,99,235,0.6)]',
    badgeBorder: 'border-[rgba(37,99,235,0.2)]',
    text: 'text-[rgb(37,99,235)]',
    subText: 'text-[rgb(71,85,105)]',
  },
  cyan: {
    bg: 'bg-[rgba(6,182,212,0.08)]',
    border: 'border-[rgba(6,182,212,0.6)]',
    badgeBorder: 'border-[rgba(6,182,212,0.2)]',
    text: 'text-[rgb(6,182,212)]',
    subText: 'text-[rgb(71,85,105)]',
  },
  emerald: {
    bg: 'bg-[rgba(16,185,129,0.08)]',
    border: 'border-[rgba(16,185,129,0.6)]',
    badgeBorder: 'border-[rgba(16,185,129,0.2)]',
    text: 'text-[rgb(16,185,129)]',
    subText: 'text-[rgb(71,85,105)]',
  },
  purple: {
    bg: 'bg-[rgba(147,51,234,0.08)]',
    border: 'border-[rgba(147,51,234,0.6)]',
    badgeBorder: 'border-[rgba(147,51,234,0.2)]',
    text: 'text-[rgb(147,51,234)]',
    subText: 'text-[rgb(71,85,105)]',
  },
};

/**
 * UniversalFileDropOverlay — 全生态通用拖拽交互引导蒙层
 * 统一沉淀星映转码、全能下载等全场景拖拽文件时的视觉反馈规范。
 * 遵循严格零 Emoji、纯浅色现代科技风与单文件 ≤ 300 行红线规范。
 */
export const UniversalFileDropOverlay: Component<UniversalFileDropOverlayProps> = (props) => {
  const activeDragging = () => {
    return typeof props.isDragging === 'function' ? props.isDragging() : props.isDragging;
  };

  const themeConfig = () => THEME_STYLES[props.theme || 'blue'];

  return (
    <>
      {props.children}
      <Show when={activeDragging()}>
        <div
          class={[
            'absolute inset-0 z-50 flex items-center justify-center pointer-events-none select-none',
            'backdrop-blur-[2px] transition-all duration-200 border-2 border-dashed',
            themeConfig().bg,
            themeConfig().border,
            props.class || '',
          ].join(' ')}
        >
          <div
            class={[
              'px-6 py-3.5 rounded-full bg-white shadow-2xl border flex items-center gap-3',
              'transition-transform duration-200 transform scale-100',
              themeConfig().badgeBorder,
              props.badgeClass || '',
            ].join(' ')}
          >
            <span
              class={[
                props.icon || 'i-carbon-upload',
                'animate-bounce text-xl shrink-0',
                themeConfig().text,
              ].join(' ')}
            />
            <div class="flex flex-col items-start leading-tight">
              <span class={`font-bold text-sm tracking-tight ${themeConfig().text}`}>
                {props.text || '释放鼠标立即载入文件'}
              </span>
              <Show when={props.subText}>
                <span class={`text-xs mt-0.5 font-normal ${themeConfig().subText}`}>
                  {props.subText}
                </span>
              </Show>
            </div>
          </div>
        </div>
      </Show>
    </>
  );
};

export default UniversalFileDropOverlay;
