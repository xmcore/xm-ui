import { onCleanup, createSignal, createEffect, Show, For, Portal, createTrackedEffect } from '../utils/solidCompat';
import { Dialog } from './Dialog';
import { Button } from './Button';
import { SurpriseRain } from './SurpriseRain';
/**
 * SurpriseUpgradeDialog — 个性化升级惊喜弹窗 (全局通用版)
 *
 * 动画序列：
 * Stage 1 → 礼盒出现（0~1.5s）
 * Stage 2 → 礼盒开启 + 五彩纸屑（1.5~3s）
 * Stage 3 → @用户名打字机 + 感谢文案（3~5s）
 * Stage 4 → 升级内容 + CTA 按钮
 */
import './SurpriseUpgradeDialog.css'

export interface SurpriseUpgradeData {
  id: number;
  version: string;
  changelog: string;
  surpriseMessage?: string;
  surprise_message?: string;
  username: string;
}

interface SurpriseUpgradeDialogProps {
  open: boolean;
  data: SurpriseUpgradeData | null;
  onClose: () => void;
  onConfirmUpgrade?: () => void;
  onAcknowledge?: (id: number) => void;
  isPreview?: boolean;
}

type AnimStage = 'idle' | 'gift-appear' | 'gift-open' | 'reveal' | 'content';

export function SurpriseUpgradeDialog(props: SurpriseUpgradeDialogProps) {
  const [stage, setStage] = createSignal<AnimStage>('idle');
  const [typedName, setTypedName] = createSignal('');
  const [showMessage, setShowMessage] = createSignal(false);
  const [showContent, setShowContent] = createSignal(false);

  // 动画调度引擎
  let timers: number[] = [];

  const clearTimers = () => {
    timers.forEach(t => clearTimeout(t));
    timers = [];
  };

  const startAnimation = () => {
    clearTimers();
    queueMicrotask(() => {
      setStage('idle');
      setTypedName('');
      setShowMessage(false);
      setShowContent(false);
    });

    // Stage 1: 礼盒出现
    timers.push(window.setTimeout(() => setStage('gift-appear'), 100));

    // Stage 2: 礼盒开启 + confetti
    timers.push(window.setTimeout(() => setStage('gift-open'), 1800));

    // Stage 3: @用户名打字机
    timers.push(window.setTimeout(() => {
      setStage('reveal');
      const name = props.data?.username || '尊贵的用户';
      const fullText = `@${name}`;
      let index = 0;
      const typeInterval = setInterval(() => {
        index++;
        setTypedName(fullText.slice(0, index));
        if (index >= fullText.length) {
          clearInterval(typeInterval);
          // 显示感谢文案
          timers.push(window.setTimeout(() => setShowMessage(true), 400));
        }
      }, 80);
      timers.push(typeInterval as unknown as number);
    }, 3200));

    // Stage 4: 升级内容
    timers.push(window.setTimeout(() => {
      setStage('content');
      setShowContent(true);
    }, 5500));
  };

  createTrackedEffect(() => {
    if (props.open && props.data) {
      startAnimation();
    } else {
      clearTimers();
      queueMicrotask(() => setStage('idle'));
    }
  });

  onCleanup(clearTimers);

  const handleClose = () => {
    if (props.isPreview) {
      props.onClose();
      return;
    }
    if (props.data && props.onAcknowledge) {
      props.onAcknowledge(props.data.id);
    }
    props.onClose();
  };

  // prefers-reduced-motion 检测
  const prefersReducedMotion = typeof window !== 'undefined'
    && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  return (
    <Dialog
      open={props.open && !!props.data}
      onClose={handleClose}
      fullScreen={true}
      hideHeader={true}
      class="!bg-[rgba(0,0,0,0.5)] !backdrop-blur-md !border-none !shadow-none"
      contentClass="flex items-center justify-center w-full h-full min-h-0 relative select-none"
    >
      {/* ====== 升级惊喜粒子雨与交互爆破层 ====== */}
      <SurpriseRain open={stage() === 'gift-open' || stage() === 'reveal' || stage() === 'content'} />

      {/* ====== 主内容卡片 ====== */}
      <div
        class="relative w-[28rem] max-w-[90vw] rounded-3xl overflow-hidden bg-[var(--bg-card)] shadow-2xl"
        class={{ 'surprise-card-enter': !prefersReducedMotion }}
      >
        {/* 关闭按钮 */}
        <button
          onClick={handleClose}
          class="absolute top-4 right-4 w-8 h-8 rounded-full bg-[rgba(0,0,0,0.1)] hover:bg-[rgba(0,0,0,0.2)] flex items-center justify-center transition-colors z-50 border-none cursor-pointer"
        >
          <span class="i-carbon-close text-lg text-[var(--text-muted)]" />
        </button>

        <div class="flex flex-col items-center text-center px-8 py-8">

          {/* ====== Stage 1 & 2: 礼盒 ====== */}
          <Show when={stage() !== 'idle'}>
            <div class="relative w-24 h-24 mb-4">
              {/* 光晕背景 */}
              <div
                class="absolute inset-0 rounded-full"
                class={{
                  'surprise-glow': stage() !== 'idle',
                  'surprise-glow-burst': stage() === 'gift-open',
                }}
              />

              {/* 礼盒图标 */}
              <div
                class="relative w-full h-full flex items-center justify-center"
                class={{
                  'surprise-gift-bounce': stage() === 'gift-appear',
                  'surprise-gift-shake': stage() === 'gift-open',
                }}
              >
                <Show when={stage() === 'gift-appear'}>
                  <div class="text-6xl">🎁</div>
                </Show>
                <Show when={stage() === 'gift-open' || stage() === 'reveal' || stage() === 'content'}>
                  <div class="text-6xl surprise-gift-pop">🎉</div>
                </Show>
              </div>

              {/* 发光粒子 */}
              <Show when={stage() === 'gift-open'}>
                <div class="absolute inset-0">
                  {[0, 1, 2, 3, 4, 5].map(i => (
                    <div
                      class="absolute w-2 h-2 rounded-full bg-[#FFD93D] surprise-sparkle"
                      style={{
                        top: '50%',
                        left: '50%',
                        "animation-delay": `${i * 0.15}s`,
                        "--sparkle-angle": `${i * 60}deg`,
                      }}
                    />
                  ))}
                </div>
              </Show>
            </div>
          </Show>

          {/* ====== Stage 3: @用户名 + 感谢文案 ====== */}
          <Show when={stage() === 'reveal' || stage() === 'content'}>
            <div class="mb-4 w-full">
              {/* 用户名打字机 */}
              <h2
                class="text-3xl font-black bg-gradient-to-r from-[#6C63FF] via-[#FF6B6B] to-[#FFD93D] bg-clip-text text-transparent mb-3"
                class={{ 'surprise-text-enter': !prefersReducedMotion }}
              >
                {typedName()}
                <Show when={typedName().length < `@${props.data?.username || '尊贵的用户'}`.length}>
                  <span class="inline-block w-[2px] h-[1em] bg-[var(--brand)] ml-0.5 surprise-cursor-blink align-middle" />
                </Show>
              </h2>

              {/* 感谢文案 */}
              <Show when={showMessage()}>
                <p
                  class="text-[var(--text-secondary)] text-sm leading-relaxed max-w-[20rem] mx-auto"
                  class={{ 'surprise-fade-up': !prefersReducedMotion }}
                >
                  {props.data?.surpriseMessage || props.data?.surprise_message || '这次升级惊喜，是专门为您打造的 ✨'}
                </p>
              </Show>
            </div>
          </Show>

          {/* ====== Stage 4: 升级内容 ====== */}
          <Show when={showContent()}>
            <div
              class="w-full"
              class={{ 'surprise-fade-up': !prefersReducedMotion }}
            >
              {/* 版本号 */}
              <div
                class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold mb-3"
                style={{
                  background: 'var(--product-brand-glow, rgba(76, 175, 80, 0.15))',
                  color: 'var(--product-brand, var(--brand, #4CAF50))'
                }}
              >
                <div class="i-carbon-upgrade text-sm" />
                v{props.data?.version}
              </div>

              {/* 更新日志 */}
              <Show when={props.data?.changelog}>
                <div class="bg-[var(--bg-panel)] rounded-2xl p-4 text-left mb-5 border border-[var(--border-subtle)] max-h-[160px] overflow-y-auto">
                  <h4 class="text-xs font-bold text-[var(--text-muted)] mb-2 flex items-center gap-1">
                    <div class="i-carbon-list-checked text-sm" />
                    本次更新内容
                  </h4>
                  <div class="text-sm text-[var(--text-primary)] leading-relaxed whitespace-pre-wrap">
                    {props.data?.changelog}
                  </div>
                </div>
              </Show>

              {/* CTA 按钮 */}
              <Button
                variant="primary"
                onClick={(e) => (props.isPreview ? handleClose() : props.onConfirmUpgrade?.(e))}
                class="w-full py-3 text-base font-black rounded-2xl surprise-cta-glow flex items-center justify-center gap-2 !bg-gradient-to-r !from-[#6C63FF] !to-[#FF6B6B]"
              >
                <span class="text-lg">🎁</span>
                {props.isPreview ? '我知道了' : '开启这份升级包'}
              </Button>

              <Show when={!props.isPreview}>
                <button
                  onClick={handleClose}
                  class="mt-3 text-xs text-[var(--text-muted)] hover:text-[var(--text-secondary)] transition-colors border-none bg-transparent cursor-pointer"
                >
                  稍后再说
                </button>
              </Show>
            </div>
          </Show>

          {/* 等待阶段的加载提示 */}
          <Show when={stage() === 'gift-appear'}>
            <p class="text-sm text-[var(--text-muted)] mt-2 surprise-fade-in">
              有一份特别的惊喜正在为您拆封...
            </p>
          </Show>
        </div>
      </div>
    </Dialog>
  );

}
