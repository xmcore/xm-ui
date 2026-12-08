import { createMemo, createSignal, onSettled, Show } from 'solid-js';
import { Button } from '../Button';
import { Input } from '../Input';
import { Tag } from '../Tag';
import { assessContrast, normalizeHex, readBrandHex, suggestCompliantHex, type ContrastLevel } from './colorMath';

export interface ContrastCheckerProps {
  foreground?: string;
  background?: string;
  onForegroundChange?: (hex: string) => void;
  onBackgroundChange?: (hex: string) => void;
  sampleTitle?: string;
  sampleBody?: string;
  class?: string;
}

function levelTagType(level: ContrastLevel): 'success' | 'warning' | 'danger' {
  if (level === 'AAA' || level === 'AA') return 'success';
  if (level === 'AALarge') return 'warning';
  return 'danger';
}

function levelLabel(level: ContrastLevel): string {
  if (level === 'AAA') return 'AAA 通过';
  if (level === 'AA') return 'AA 通过';
  if (level === 'AALarge') return '仅大字 AA';
  return '未通过';
}

export function ContrastChecker(props: ContrastCheckerProps) {
  const [brandHex, setBrandHex] = createSignal(readBrandHex());

  onSettled(() => {
    setBrandHex(readBrandHex());
    if (typeof MutationObserver === 'undefined' || typeof document === 'undefined') return;
    const observer = new MutationObserver(() => {
      setBrandHex(readBrandHex());
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['style', 'class', 'data-theme'],
    });
    return () => observer.disconnect();
  });

  const fg = createMemo(() => {
    const raw = props.foreground?.trim();
    if (!raw || raw === 'var(--brand)') return brandHex();
    return raw;
  });
  const bg = createMemo(() => props.background?.trim() || '#FFFFFF');

  const report = createMemo(() => assessContrast(fg(), bg()));
  const compliantFg = createMemo(() => suggestCompliantHex(fg(), bg(), 4.5));

  const handleSwap = () => {
    const currentFg = fg();
    const currentBg = bg();
    props.onForegroundChange?.(currentBg);
    props.onBackgroundChange?.(currentFg);
  };

  const handleAutoFix = () => {
    props.onForegroundChange?.(compliantFg());
  };

  return (
    <div class={['flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4', props.class]}>
      {/* 实时预览画布 */}
      <div
        class="flex flex-col gap-1.5 rounded-lg border border-[rgba(0,0,0,0.1)] p-4 transition-colors"
        style={{ 'background-color': report().background, color: report().foreground }}
      >
        <div class="flex items-center justify-between gap-2">
          <span class="text-base font-bold tracking-tight">
            {props.sampleTitle ?? '虹谱无障碍排版预览 · AaBbCc'}
          </span>
          <span class="rounded-md bg-[rgba(0,0,0,0.1)] px-2 py-0.5 font-mono text-xs font-semibold">
            {report().ratio.toFixed(2)} : 1
          </span>
        </div>
        <p class="text-xs leading-relaxed opacity-95">
          {props.sampleBody ?? '正文小字对比度建议达到 4.5:1 以上（WCAG AA），关键数据与按钮文字推荐达到 7.0:1（AAA）。'}
        </p>
      </div>

      {/* 评级徽标矩阵 */}
      <div class="grid grid-cols-3 gap-2">
        <div class="flex flex-col items-start gap-1 rounded-lg border border-gray-100 bg-gray-50 p-2.5">
          <span class="text-[11px] text-gray-500">正文小字 (≥ 4.5:1)</span>
          <Tag size="sm" type={levelTagType(report().normalText)}>{levelLabel(report().normalText)}</Tag>
        </div>
        <div class="flex flex-col items-start gap-1 rounded-lg border border-gray-100 bg-gray-50 p-2.5">
          <span class="text-[11px] text-gray-500">大号标题 (≥ 3.0:1)</span>
          <Tag size="sm" type={levelTagType(report().largeText)}>{levelLabel(report().largeText)}</Tag>
        </div>
        <div class="flex flex-col items-start gap-1 rounded-lg border border-gray-100 bg-gray-50 p-2.5">
          <span class="text-[11px] text-gray-500">UI 图标/边框 (≥ 3.0:1)</span>
          <Tag size="sm" type={report().uiComponent ? 'success' : 'danger'}>
            {report().uiComponent ? '合格' : '偏弱'}
          </Tag>
        </div>
      </div>

      {/* 前背景色输入与一键合规修复 */}
      <div class="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <Input
          size="sm"
          value={fg()}
          onInput={(e) => {
            const norm = normalizeHex(e.currentTarget.value);
            if (norm) props.onForegroundChange?.(norm);
          }}
          prefixIcon="i-carbon-text-color"
          copyable
          clearable={false}
          placeholder="前景色 #111827"
        />
        <Input
          size="sm"
          value={bg()}
          onInput={(e) => {
            const norm = normalizeHex(e.currentTarget.value);
            if (norm) props.onBackgroundChange?.(norm);
          }}
          prefixIcon="i-carbon-color-palette"
          copyable
          clearable={false}
          placeholder="背景色 #FFFFFF"
        />
      </div>

      <div class="flex flex-wrap items-center justify-between gap-2">
        <Button size="sm" variant="outline" onClick={handleSwap}>
          <span class="i-carbon-arrows-horizontal mr-1 text-xs" />
          互换前背景
        </Button>
        <Show when={report().normalText === 'Fail'}>
          <Button size="sm" variant="primary" onClick={handleAutoFix}>
            <span class="i-carbon-magic-wand mr-1 text-xs" />
            一键修正为合规色 ({compliantFg()})
          </Button>
        </Show>
      </div>
    </div>
  );
}
