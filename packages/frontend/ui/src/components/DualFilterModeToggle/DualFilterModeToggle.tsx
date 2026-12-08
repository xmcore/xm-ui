import { createMemo, type JSX } from '../../utils/solidCompat';
import { Tooltip } from '../Tooltip';
import { FilterModeDeck } from './FilterModeDeck';

export type DualFilterModeValue = 'exclude' | 'allow';

export interface DualFilterModeToggleProps {
  value: DualFilterModeValue;
  onChange: (val: DualFilterModeValue) => void;
  excludeLabel?: string | JSX.Element;
  allowLabel?: string | JSX.Element;
  /** @deprecated 不再展示副文案，保留兼容 */
  excludeHint?: string;
  allowHint?: string;
  excludeTooltip?: string;
  allowTooltip?: string;
  excludeSuffix?: JSX.Element;
  allowSuffix?: JSX.Element;
  allowCount?: number;
  maskColor?: string;
  disabled?: boolean;
  class?: string;
  /** 白名单舱 DOM id（CrossRefChip 锚点） */
  allowDeckId?: string;
  /** 黑名单舱 DOM id */
  excludeDeckId?: string;
}

/** 外壳 h-10（40px）减上下各 1px 边框 = 38px，45° 斜缝上下各偏 19px */
const SEAM_HALF = '19px';
const SLAB_LEFT = `polygon(0 0, calc(50% + ${SEAM_HALF}) 0, calc(50% - ${SEAM_HALF}) 100%, 0 100%)`;
const SLAB_RIGHT = `polygon(calc(50% + ${SEAM_HALF}) 0, 100% 0, 100% 100%, calc(50% - ${SEAM_HALF}) 100%)`;

/** 全高 45° 容器色斜槽，两侧各压一道 border-subtle 细边 */
function DiagonalSeam(props: { color: string }) {
  return (
    <div
      aria-hidden="true"
      class="pointer-events-none absolute left-1/2 top-1/2 z-[1]"
      style={{
        width: '4px',
        height: '220%',
        background: props.color,
        transform: 'translate(-50%, -50%) rotate(45deg)',
        'box-shadow': '1px 0 0 var(--border-subtle), -1px 0 0 var(--border-subtle)',
      }}
    />
  );
}

function ActiveSlab(props: { side: 'left' | 'right'; warn: boolean }) {
  return (
    <div
      aria-hidden="true"
      class="pointer-events-none absolute inset-0 z-0"
      style={{
        'clip-path': props.side === 'left' ? SLAB_LEFT : SLAB_RIGHT,
        background: props.warn ? 'rgba(245, 158, 11, 0.12)' : 'var(--brand-10)',
        transition: 'clip-path 320ms cubic-bezier(0.22, 1, 0.36, 1), background-color 200ms ease',
      }}
    />
  );
}

export function DualFilterModeToggle(props: DualFilterModeToggleProps) {
  const isExclude = () => props.value === 'exclude';
  const isAllow = () => props.value === 'allow';
  const allowEmptyWarn = createMemo(
    () => isAllow() && props.allowCount !== undefined && props.allowCount === 0,
  );

  const pick = (next: DualFilterModeValue) => {
    if (props.disabled || next === props.value) return;
    props.onChange(next);
  };
  const swap = () => pick(isExclude() ? 'allow' : 'exclude');

  const excludeText = () => props.excludeLabel ?? '黑名单';
  const allowText = () => props.allowLabel ?? '白名单';
  const ariaOf = (label: string | JSX.Element, fallback: string) =>
    typeof label === 'string' ? label : fallback;

  const excludeTip = () => props.excludeTooltip || '点击切换为黑名单模式 · 点头像管理成员';
  const allowTip = () => props.allowTooltip || '点击切换为白名单模式 · 点头像管理成员';
  const shellBg = () => props.maskColor ?? 'var(--bg-card,#ffffff)';

  return (
    <div
      role="group"
      aria-label="过滤模式"
      class={`relative flex h-10 w-full min-w-[11rem] items-stretch overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card,#fff)] ${
        props.disabled ? 'opacity-50' : ''
      } ${props.class || ''}`}
    >
      <ActiveSlab side={isExclude() ? 'left' : 'right'} warn={allowEmptyWarn()} />
      <DiagonalSeam color={shellBg()} />

      <Tooltip content={excludeTip()} theme="light" fill class="relative z-[2] min-w-0 flex-1">
        <FilterModeDeck
          id={props.excludeDeckId}
          crossRefSlab="left"
          side="left"
          active={isExclude()}
          label={excludeText()}
          ariaLabel={
            isExclude()
              ? `${ariaOf(excludeText(), '黑名单')}模式，当前生效`
              : `${ariaOf(excludeText(), '黑名单')}模式，点击切换`
          }
          suffix={props.excludeSuffix}
          disabled={props.disabled}
          onSelect={() => pick('exclude')}
          onSwap={swap}
        />
      </Tooltip>

      <Tooltip content={allowTip()} theme="light" fill class="relative z-[2] min-w-0 flex-1">
        <FilterModeDeck
          id={props.allowDeckId}
          crossRefSlab="right"
          side="right"
          active={isAllow()}
          label={allowText()}
          ariaLabel={
            isAllow()
              ? `${ariaOf(allowText(), '白名单')}模式，当前生效`
              : `${ariaOf(allowText(), '白名单')}模式，点击切换`
          }
          suffix={props.allowSuffix}
          warn={allowEmptyWarn()}
          disabled={props.disabled}
          onSelect={() => pick('allow')}
          onSwap={swap}
        />
      </Tooltip>
    </div>
  );
}