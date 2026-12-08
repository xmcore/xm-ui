import { type Component, Show, createSignal, createMemo, onSettled, onCleanup, createTrackedEffect } from 'solid-js';
import type { RechargeTierItem, RechargeTierChartProps } from './rechargeTierChartTypes'; export type { RechargeTierItem, RechargeTierChartProps };
import { Button } from './Button';
import { TierEditModal } from './TierEditModal';
import { TierContextMenu } from './TierContextMenu';
import { formatCompactAmount, buildSplinePaths, type ChartPoint } from './chartSplineUtils';

export const RechargeTierChart: Component<RechargeTierChartProps> = (props) => {
  const [hoveredIdx, setHoveredIdx] = createSignal<number | null>(null), [editingIdx, setEditingIdx] = createSignal<number | null>(null);
  const [contextMenu, setContextMenu] = createSignal<{ x: number; y: number; index: number } | null>(null), [containerW, setContainerW] = createSignal(760);

  let containerRef: HTMLDivElement | undefined;
  let scrollRef: HTMLDivElement | undefined;
  let resizeObserver: ResizeObserver | null = null;
  let isDrag = false, dragStartX = 0, dragScrollLeft = 0, hasDragged = false;

  const isAmber = () => props.colorTheme === 'amber';
  const chartId = () => props.id || (isAmber() ? 'tier_chart_amber' : 'tier_chart_brand');
  const themeStroke = () => (isAmber() ? '#f59e0b' : 'var(--brand, #07c160)');
  const themeGradStart = () => (isAmber() ? '#f59e0b' : 'var(--brand, #07c160)');
  const unit = () => props.unit || '点';
  const safeTiers = createMemo(() => props.tiers || []);
  const maxBonus = createMemo(() => Math.max(...safeTiers().map((t) => t.bonus), 10) * 1.35);

  const handleGlobalClick = (e: MouseEvent) => {
    if (contextMenu() && !((e.target as HTMLElement).closest('.tier-context-menu'))) setContextMenu(null);
  };
  const onWindowMouseMove = (e: MouseEvent) => {
    if (!isDrag || !scrollRef) return;
    const dx = e.clientX - dragStartX;
    if (Math.abs(dx) > 4) { hasDragged = true; scrollRef.scrollLeft = dragScrollLeft - dx; }
  };
  const onWindowMouseUp = () => { if (isDrag) { isDrag = false; setTimeout(() => { hasDragged = false; }, 80); } };

  window.addEventListener('pointerdown', handleGlobalClick);
  window.addEventListener('mousemove', onWindowMouseMove);
  window.addEventListener('mouseup', onWindowMouseUp);

  onSettled(() => {
    if (typeof ResizeObserver !== 'undefined' && containerRef) {
      resizeObserver = new ResizeObserver((entries) => {
        for (const entry of entries) {
          if (entry.contentRect.width > 200) setContainerW(Math.floor(entry.contentRect.width));
        }
      });
      resizeObserver.observe(containerRef);
    }
  });

  onCleanup(() => {
    resizeObserver?.disconnect();
    window.removeEventListener('pointerdown', handleGlobalClick);
    window.removeEventListener('mousemove', onWindowMouseMove);
    window.removeEventListener('mouseup', onWindowMouseUp);
  });

  const scrollToFarRight = () => {
    requestAnimationFrame(() => { if (scrollRef) scrollRef.scrollTo({ left: scrollRef.scrollWidth, behavior: 'smooth' }); });
    setTimeout(() => { if (scrollRef) scrollRef.scrollTo({ left: scrollRef.scrollWidth, behavior: 'smooth' }); }, 80);
    setTimeout(() => { if (scrollRef) scrollRef.scrollLeft = scrollRef.scrollWidth; }, 220);
  };

  let prevLength = safeTiers().length;
  createTrackedEffect(() => {
    const curLen = safeTiers().length;
    if (curLen > prevLength) scrollToFarRight();
    prevLength = curLen;
  });

  const handleSaveTier = (idx: number, minAmount: number, bonus: number) => {
    props.onChange?.(safeTiers().map((item, i) => (i === idx ? { min_amount: minAmount, bonus } : item)));
  };

  const handleDeleteTier = (idx: number) => {
    const list = safeTiers();
    if (list.length <= 1) return;
    props.onChange?.(list.filter((_, i) => i !== idx));
    setContextMenu(null);
  };

  const handleQuickAdd = () => {
    if (props.onAddTier) {
      props.onAddTier();
    } else {
      const list = safeTiers();
      const last = list[list.length - 1];
      const nextAmount = last ? last.min_amount * 2 : 100;
      const nextBonus = last ? Math.round(last.bonus * 1.5) : 18;
      props.onChange?.([...list, { min_amount: nextAmount, bonus: nextBonus }]);
    }
    scrollToFarRight();
  };

  const openBarMenu = (idx: number, e: MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    if (props.readonly || hasDragged) return;
    const rect = containerRef?.getBoundingClientRect();
    const x = Math.min((rect?.width || 760) - 160, Math.max(10, e.clientX - (rect?.left || 0)));
    const y = Math.min((rect?.height || 220) - 100, Math.max(10, e.clientY - (rect?.top || 0)));
    setContextMenu({ x, y, index: idx });
  };

  const onMouseDown = (e: MouseEvent) => {
    if (e.button !== 0 || !scrollRef) return;
    isDrag = true; hasDragged = false; dragStartX = e.clientX; dragScrollLeft = scrollRef.scrollLeft;
  };

  const layout = createMemo(() => {
    const list = safeTiers();
    const totalSlots = list.length + (props.readonly ? 0 : 1);
    const baseW = Math.max(containerW() - 28, 720);
    const slotW = Math.max(68, baseW / Math.max(totalSlots, 8));
    const paddingX = 36;
    const width = Math.max(baseW, paddingX * 2 + totalSlots * slotW);
    const baseY = 146;
    const chartH = 110;
    const barW = Math.min(26, Math.max(16, slotW * 0.35));

    const points: ChartPoint[] = list.map((t, i) => {
      const cx = paddingX + i * slotW + slotW / 2;
      const h = Math.max(12, (t.bonus / maxBonus()) * chartH);
      const y = baseY - h;
      const rate = t.min_amount > 0 ? ((t.bonus / t.min_amount) * 100).toFixed(1) : '0.0';
      return {
        cx, y, h, index: i, min_amount: t.min_amount, bonus: t.bonus, rate, total: t.min_amount + t.bonus,
        formattedAmount: formatCompactAmount(t.min_amount), formattedBonus: formatCompactAmount(t.bonus), item: t,
      };
    });

    const { curvePath, areaPath } = buildSplinePaths(points, baseY);
    return { slotW, paddingX, width, baseY, barW, points, curvePath, areaPath };
  });

  return (
    <div class={`bg-white rounded-xl border border-gray-200 shadow-xs overflow-hidden ${props.class || ''}`}>
      {/* 顶部工具栏 */}
      <div class="px-3.5 py-2.5 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
        <div class="flex items-center gap-2">
          <span class="text-xs font-semibold text-gray-800">{props.title || '充值满赠阶梯走势'}</span>
          <span class={`text-[10px] px-1.5 py-0.5 rounded font-medium border ${
            isAmber()
              ? 'bg-amber-50 text-amber-700 border-amber-200'
              : 'bg-[var(--brand-10)] text-[var(--brand)] border-[rgba(var(--brand-rgb),0.25)]'
          }`}>
            {props.badgeText || '平滑曲线 · 点击柱体菜单 / 按住左右拖动'}
          </span>
        </div>
        <div class="flex items-center gap-2">
          {props.extraHeader}
          <Show when={props.onResetDefault && !props.readonly && props.enabled !== false}>
            <Button
              variant="outline"
              size="xs"
              confirmTitle={props.resetTitle || '确定恢复默认梯度吗？'}
              confirmDescription={props.resetDesc || '恢复后当前阶梯设置将被系统默认梯度覆盖，此操作不可逆。'}
              confirmOkVariant="warning"
              onConfirm={props.onResetDefault}
            >
              {props.resetText || '恢复默认梯度'}
            </Button>
          </Show>
        </div>
      </div>

      {/* 禁用状态提示 */}
      <Show
        when={props.enabled !== false}
        fallback={
          <div class="p-6 text-center text-xs text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950">
            {props.disabledNotice || '未开启首充专享，新老客户统一按常规阶梯赠送。'}
          </div>
        }
      >
        {/* SVG 走势图 */}
        <div ref={containerRef} class="p-3 relative">
          <div
            ref={scrollRef} onMouseDown={onMouseDown}
            class="relative w-full h-50 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:16px_16px] rounded-lg border border-gray-100 overflow-x-auto overflow-y-hidden custom-scrollbar cursor-grab active:cursor-grabbing select-none"
          >
            <svg viewBox={`0 0 ${layout().width} 180`} style={{ width: `${layout().width}px`, height: '100%', 'min-width': '100%' }} class="select-none block">
              <defs>
                <linearGradient id={`${chartId()}_curveAreaGrad`} x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color={themeGradStart()} stop-opacity="0.22" /><stop offset="100%" stop-color={themeGradStart()} stop-opacity="0.01" /></linearGradient>
                <linearGradient id={`${chartId()}_barGrad`} x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color={themeGradStart()} stop-opacity="0.75" /><stop offset="100%" stop-color={themeGradStart()} stop-opacity="0.12" /></linearGradient>
                <linearGradient id={`${chartId()}_barGradHover`} x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color={themeGradStart()} stop-opacity="1" /><stop offset="100%" stop-color={themeGradStart()} stop-opacity="0.35" /></linearGradient>
              </defs>

              <line x1="20" y1="36" x2={layout().width - 20} y2="36" stroke="#f1f5f9" stroke-width="1" stroke-dasharray="4 4" />
              <line x1="20" y1="90" x2={layout().width - 20} y2="90" stroke="#f1f5f9" stroke-width="1" stroke-dasharray="4 4" />
              <line x1="20" y1={layout().baseY} x2={layout().width - 20} y2={layout().baseY} stroke="#e2e8f0" stroke-width="1.5" />

              <Show when={layout().areaPath}><path d={layout().areaPath} fill={`url(#${chartId()}_curveAreaGrad)`} /></Show>
              <Show when={layout().curvePath}><path d={layout().curvePath} fill="none" stroke={themeStroke()} stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" /></Show>

              {layout().points.map((pt) => {
                const isHover = () => hoveredIdx() === pt.index;
                return (
                  <g
                    class="cursor-pointer transition-all duration-150"
                    onMouseEnter={() => setHoveredIdx(pt.index)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    onClick={(e) => openBarMenu(pt.index, e)}
                    onContextMenu={(e) => openBarMenu(pt.index, e)}
                  >
                    <rect
                      x={pt.cx - layout().barW / 2} y={pt.y} width={layout().barW} height={pt.h} rx="4"
                      fill={isHover() ? `url(#${chartId()}_barGradHover)` : `url(#${chartId()}_barGrad)`}
                      stroke={themeStroke()} stroke-width={isHover() ? '2' : '1'}
                    />
                    <circle cx={pt.cx} cy={pt.y} r={isHover() ? '4' : '3'} fill="#ffffff" stroke={themeStroke()} stroke-width="1.8" />
                    <g transform={`translate(${pt.cx}, ${Math.max(16, pt.y - 14)})`}>
                      <rect
                        x="-20" y="-10" width="40" height="15" rx="3.5" fill="#ffffff"
                        stroke={isHover() ? themeStroke() : (isAmber() ? 'rgba(245,158,11,0.3)' : 'rgba(var(--brand-rgb),0.25)')}
                        stroke-width={isHover() ? '1.2' : '0.8'}
                      />
                      <text x="0" y="-1.5" text-anchor="middle" font-weight={isHover() ? '800' : '700'} fill={themeStroke()} style={{ 'font-size': '8.5px' }}>
                        +{pt.formattedBonus}
                      </text>
                    </g>
                    <text
                      x={pt.cx} y={layout().baseY + 16} text-anchor="middle" font-weight={isHover() ? '700' : '500'}
                      fill={isHover() ? themeStroke() : '#475569'} style={{ 'font-size': '9.5px' }} class="font-mono"
                    >
                      {pt.formattedAmount}
                    </text>
                  </g>
                );
              })}

              <Show when={!props.readonly}>
                {(() => {
                  const addCx = layout().paddingX + safeTiers().length * layout().slotW + layout().slotW / 2;
                  return (
                    <g class="cursor-pointer group" onClick={handleQuickAdd}>
                      <rect
                        x={addCx - layout().barW / 2} y={layout().baseY - 38} width={layout().barW} height={38} rx="4"
                        fill="transparent" stroke="#cbd5e1" stroke-width="1.2" stroke-dasharray="3 3"
                        class={isAmber() ? "group-hover:stroke-amber-500 group-hover:bg-amber-50 transition-all" : "group-hover:stroke-[var(--brand)] transition-all"}
                      />
                      <text x={addCx} y={layout().baseY - 18} text-anchor="middle" font-weight="bold" fill="#94a3b8" class={isAmber() ? "group-hover:fill-amber-500 transition-colors" : "group-hover:fill-[var(--brand)] transition-colors"} style={{ 'font-size': '11px' }}>+</text>
                      <text x={addCx} y={layout().baseY + 15} text-anchor="middle" font-weight="500" fill="#94a3b8" class={isAmber() ? "group-hover:fill-amber-500 transition-colors" : "group-hover:fill-[var(--brand)] transition-colors"} style={{ 'font-size': '9px' }}>加档</text>
                    </g>
                  );
                })()}
              </Show>
            </svg>
          </div>

          <Show when={contextMenu() && safeTiers()[contextMenu()!.index]}>
            <TierContextMenu
              x={contextMenu()!.x} y={contextMenu()!.y} index={contextMenu()!.index}
              tier={safeTiers()[contextMenu()!.index]}
              totalCount={safeTiers().length}
              onEdit={() => { setEditingIdx(contextMenu()!.index); setContextMenu(null); }}
              onDelete={() => handleDeleteTier(contextMenu()!.index)}
            />
          </Show>

          <div class="mt-2.5 px-3 py-2 bg-gray-50 rounded-lg text-xs text-gray-500 flex flex-wrap items-center justify-between gap-2 border border-gray-100">
            <Show
              when={hoveredIdx() !== null && layout().points[hoveredIdx()!]}
              fallback={
                <div class="flex items-center gap-1.5 text-gray-500">
                  <span class={`i-carbon-information text-xs inline-block ${isAmber() ? 'text-amber-500' : 'text-[var(--brand)]'}`} />
                  <span>点击柱体呼出快捷操作菜单；可按住图表左右平滑拖动；末尾“+”可追加新档位。</span>
                </div>
              }
            >
              {(() => {
                const pt = layout().points[hoveredIdx()!];
                return (
                  <div class="flex items-center gap-3">
                    <span class="text-gray-700 font-medium">档位 #{pt.index + 1}</span>
                    <span>充值满: <b class="font-mono text-gray-900">{pt.min_amount}</b> {unit()}</span>
                    <span>额外立赠: <b class={`font-mono ${isAmber() ? 'text-amber-600' : 'text-[var(--brand)]'}`}>+{pt.bonus}</b> {unit()} (送 {pt.rate}%)</span>
                    <span>微信回执实到: <b class={`font-mono font-bold ${isAmber() ? 'text-amber-600' : 'text-[var(--brand)]'}`}>+{pt.total}</b> {unit()}</span>
                  </div>
                );
              })()}
            </Show>
            <div class="text-[11px] text-gray-400">横轴: 充值门槛 · 纵轴: 赠送彩金</div>
          </div>
        </div>
      </Show>

      <Show when={editingIdx() !== null && safeTiers()[editingIdx()!]}>
        <TierEditModal
          open={editingIdx() !== null} onClose={() => setEditingIdx(null)}
          tierIndex={editingIdx()!} initialAmount={safeTiers()[editingIdx()!]?.min_amount || 0}
          initialBonus={safeTiers()[editingIdx()!]?.bonus || 0} totalTiersCount={safeTiers().length}
          unit={unit()} onSave={handleSaveTier} onDelete={handleDeleteTier}
        />
      </Show>
    </div>
  );
};

export default RechargeTierChart;