import type { JSX } from '@solidjs/web';
import { createMemo } from 'solid-js';
import { SettingCard } from './SettingCard';

export type ReplyEngineMode = 'auto' | 'uia_only' | 'vision_only';

export interface ReplyEngineCardProps {
  /** 当前选中的引擎模式 */
  value?: ReplyEngineMode;
  /** 模式变更回调 */
  onChange?: (mode: ReplyEngineMode) => void;
  /** 是否禁用切换 */
  disabled?: boolean;
  /** 自定义外层 Class */
  class?: string;
}

/**
 * ⚡ ReplyEngineCard - 全星码行空生态通用双轨发信引擎控制卡片
 *
 * 遵循 SolidJS 2.0 响应式与全生态统一纯净浅色规范：
 * - 纯净浅色底色与圆润无黑斑卡片
 * - 尺寸锁定 "sm" (text-xs px-3 py-1.5)
 * - 胶囊激活态文字纯白高亮 (text-white font-bold)
 */
export function ReplyEngineCard(props: ReplyEngineCardProps): JSX.Element {
  const currentMode = createMemo<ReplyEngineMode>(() => props.value || 'auto');

  const options: Array<{ key: ReplyEngineMode; label: string; desc: string }> = [
    {
      key: 'auto',
      label: '智能双轨 (推荐)',
      desc: '主轨优先 UIA 节点发信；若遇到微信版本更新失效，0.5s 极速自愈降级到 OCR 视觉定位发信。',
    },
    {
      key: 'uia_only',
      label: '传统 UIA 节点',
      desc: '仅使用 Windows 原生控件树节点进行无感注入，发信最快，但微信控件更新时无法自动补救。',
    },
    {
      key: 'vision_only',
      label: '视觉 OCR 定位',
      desc: '纯视觉几何定位输入框与发送按钮，抗版本升级能力最强，跨平台通用（Mac/Win 通用）。',
    },
  ];

  return (
    <SettingCard
      title="发信引擎与自适应调度"
      subtitle="保障微信版本升级下的发信绝对闭环，防失联、防卡死、全自动保底降级"
      icon="i-carbon-machine-learning"
      class={props.class}
      extra={
        <div class="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[var(--brand-10)] border border-[rgba(var(--brand-rgb),0.2)] text-[11px] text-[var(--brand)] font-medium">
          <span class="w-1.5 h-1.5 rounded-full bg-[var(--brand)] animate-pulse" />
          双轨引擎就绪
        </div>
      }
    >
      <div class="space-y-3 py-1">
        {/* 三档切换胶囊 */}
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {options.map((opt) => {
            const isSelected = () => currentMode() === opt.key;
            return (
              <button
                type="button"
                disabled={props.disabled}
                onClick={() => !props.disabled && props.onChange?.(opt.key)}
                class={[
                  'relative flex flex-col items-start p-3 rounded-lg border text-left transition-all duration-150',
                  'focus:outline-none focus:ring-2 focus:ring-[rgba(var(--brand-rgb),0.2)]',
                  props.disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer',
                  isSelected()
                    ? 'border-transparent bg-brand text-white shadow-sm shadow-[rgba(var(--brand-rgb),0.25)]'
                    : 'bg-white border-[rgba(0,0,0,0.05)] hover:border-[rgba(var(--brand-rgb),0.3)] hover:bg-[#f9fafb] text-neutral-800',
                ]}
              >
                <div class="flex items-center justify-between w-full mb-1">
                  <span
                    class={[
                      'text-xs font-semibold',
                      isSelected() ? 'text-white' : 'text-neutral-900',
                    ]}
                  >
                    {opt.label}
                  </span>
                  {isSelected() && (
                    <span class="i-carbon-checkmark-filled text-sm text-white" />
                  )}
                </div>
                <span
                  class={[
                    'text-[11px] leading-relaxed line-clamp-2',
                    isSelected() ? 'text-[rgba(255,255,255,0.8)]' : 'text-neutral-500',
                  ]}
                >
                  {opt.desc}
                </span>
              </button>
            );
          })}
        </div>

        {/* 底部详细策略提示条 */}
        <div class="flex items-center gap-2 p-2.5 rounded-md bg-[#f9fafb] border border-[rgba(0,0,0,0.05)] text-[11px] text-neutral-500">
          <span class="i-carbon-information text-brand text-sm flex-shrink-0" />
          <span>
            {currentMode() === 'auto' && '当前启用智能双轨制：在保持原有毫秒级发信速度的同时，彻底解决微信大版本更新失效的风险。'}
            {currentMode() === 'uia_only' && '当前锁定纯 UIA 节点模式：在极端高频发信场景下光标完全不移动，但对微信版本变动较为敏感。'}
            {currentMode() === 'vision_only' && '当前锁定纯视觉模式：通过本地轻量 OCR 物理视觉定位输入框，完全脱离 UIA 控件树依赖。'}
          </span>
        </div>
      </div>
    </SettingCard>
  );
}
