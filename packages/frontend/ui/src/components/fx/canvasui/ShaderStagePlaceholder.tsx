/**
 * ShaderStagePlaceholder —— 通用 WebGL2/CanvasUI 特效按需舞台与降级占位零件
 *
 * 1. ShaderStageBadge：WebGL2 着色器标准网格底纹 + 品牌光晕 + 徽章占位卡，100% 绑定 `var(--brand)`；
 * 2. LazyShaderStage：默认零延迟秒开清晰展示内容（绝不抢占 WebGL2 上下文导致同屏白屏），
 *    用户悬停或点击交互时即时激活当前卡片的真实 WebGL2 着色器（并发上限 2 个），移出后自动回收上下文。
 */
import { createSignal, Show, onSettled, type JSX } from '../../../utils/solidCompat';

export interface ShaderStageBadgeProps {
  /** 主标题 */
  label: string;
  /** 技术标签，默认 'WebGL2 着色器' */
  tag?: string;
  /** 可选图标类名，默认 'i-carbon-sparkles' */
  icon?: string;
  /** 可选自定义类名 */
  class?: string;
}

export function ShaderStageBadge(props: ShaderStageBadgeProps) {
  return (
    <div
      class={`w-full h-full flex flex-col items-center justify-center gap-1.5 px-4 bg-white border border-slate-200 rounded-xl relative overflow-hidden select-none ${props.class || ''}`}
      style={{
        'background-image':
          'radial-gradient(circle at 20% 20%, rgba(var(--brand-rgb, 47, 126, 246), 0.14), transparent 55%), radial-gradient(circle at 80% 80%, rgba(var(--brand-rgb, 47, 126, 246), 0.1), transparent 55%), linear-gradient(to right, rgba(148,163,184,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.12) 1px, transparent 1px)',
        'background-size': '100% 100%, 100% 100%, 16px 16px, 16px 16px',
      }}
    >
      <div class="flex items-center gap-2">
        <span class="w-6 h-6 rounded-lg flex items-center justify-center text-white text-xs shadow-xs bg-[var(--brand)]">
          <span class={props.icon || 'i-carbon-sparkles'} />
        </span>
        <span class="text-xs font-bold text-slate-800 tracking-wide">{props.label}</span>
      </div>
      <div class="flex items-center gap-1.5">
        <span class="px-1.5 py-0.5 rounded bg-[var(--brand-10)] text-[10px] font-medium text-[var(--brand)]">
          {props.tag || '悬停体验实时特效'}
        </span>
        <span
          class="w-10 h-1.5 rounded-full"
          style={{
            background: 'linear-gradient(to right, var(--brand), rgba(var(--brand-rgb, 47, 126, 246), 0.35))',
          }}
        />
      </div>
    </div>
  );
}

const MAX_ACTIVE_SHADER_STAGES = 2;
const activeShaderStages: Array<{ id: symbol; release: () => void; hovered: () => boolean }> = [];

function claimShaderStage(id: symbol, release: () => void, hovered: () => boolean): boolean {
  if (activeShaderStages.some((s) => s.id === id)) return true;
  if (activeShaderStages.length >= MAX_ACTIVE_SHADER_STAGES) {
    const victimIdx = activeShaderStages.findIndex((s) => !s.hovered());
    const idx = victimIdx !== -1 ? victimIdx : 0;
    const [victim] = activeShaderStages.splice(idx, 1);
    victim?.release();
  }
  activeShaderStages.push({ id, release, hovered });
  return true;
}

function releaseShaderStage(id: symbol) {
  const idx = activeShaderStages.findIndex((s) => s.id === id);
  if (idx !== -1) activeShaderStages.splice(idx, 1);
}

export interface LazyShaderStageProps {
  /** 未激活或超出并发配额时的占位渲染 */
  fallback: () => JSX.Element;
  /** 激活后的真实着色器舞台内容 */
  children: () => JSX.Element;
  /** 舞台高度，默认 '260px' */
  height?: string;
  class?: string;
}

export function LazyShaderStage(props: LazyShaderStageProps) {
  const stageId = Symbol('shader-stage');
  const [hovered, setHovered] = createSignal(false);
  const [active, setActive] = createSignal(false);
  let releaseTimer: number | undefined;

  const activate = () => {
    if (releaseTimer !== undefined) {
      window.clearTimeout(releaseTimer);
      releaseTimer = undefined;
    }
    if (active()) return;
    if (claimShaderStage(stageId, () => setActive(false), hovered)) {
      setActive(true);
    }
  };

  const scheduleRelease = () => {
    if (releaseTimer !== undefined) window.clearTimeout(releaseTimer);
    releaseTimer = window.setTimeout(() => {
      releaseTimer = undefined;
      if (!hovered()) {
        releaseShaderStage(stageId);
        setActive(false);
      }
    }, 600);
  };

  onSettled(() => {
    return () => {
      if (releaseTimer !== undefined) window.clearTimeout(releaseTimer);
      releaseShaderStage(stageId);
    };
  });

  return (
    <div
      style={{ height: props.height || '260px' }}
      class={`w-full rounded-xl overflow-hidden bg-white ${props.class || ''}`}
      onPointerEnter={() => {
        setHovered(true);
        activate();
      }}
      onPointerDown={() => {
        setHovered(true);
        activate();
      }}
      onPointerLeave={() => {
        setHovered(false);
        scheduleRelease();
      }}
    >
      <Show when={active()} fallback={props.fallback()}>
        {props.children()}
      </Show>
    </div>
  );
}
