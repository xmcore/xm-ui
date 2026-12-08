/**
 * VolumeWidget.tsx — 全局生态通用音量控制零件
 * 支持：
 * 1. 模式切换：'popover'（悬停/点击弹出浮层胶囊）与 'inline'（常驻内联平铺）；
 * 2. 方向形态：'vertical'（纵向垂直滑道）与 'horizontal'（横向水平滑道）；
 * 3. 交互标准：单击一键静音/取消静音、鼠标滚轮无级调音（自动唤醒浮层）、精准点击与平滑拖拽；
 * 4. 自动持久化：支持双模运作（受控模式向下完全兼容，非受控模式自动接入生态 useStoredVolume 全局记忆）；
 * 5. 遵循单文件 ≤ 300 行死锁红线规范。
 */
import { createSignal, createMemo, onCleanup, onSettled, Show } from '../utils/solidCompat';
import { Popover } from './Popover';
import { useStoredVolume, saveVolume, saveMuted, resolveStorageKeys } from '../hooks/useStoredVolume';

import { type VolumeWidgetProps, POPUP_GLASS_STYLE, POPUP_LIGHT_STYLE } from './volumeWidgetTypes';
export type { VolumeWidgetProps };

export function VolumeWidget(props: VolumeWidgetProps) {
  const [isOpen, setIsOpen] = createSignal(false);
  const [isHovered, setIsHovered] = createSignal(false);
  const [isDragging, setIsDragging] = createSignal(false);
  let trackRef: HTMLDivElement | undefined;
  let autoCloseTimer: ReturnType<typeof setTimeout> | null = null;

  onCleanup(() => { if (autoCloseTimer) clearTimeout(autoCloseTimer); });

  // 监听全生态播放器键盘调音事件 (上下箭头键)，自动唤出音量调节浮层并在停顿 1.5s 后自动隐藏
  onSettled(() => {
    if (typeof window === 'undefined') return;
    const handleHotkeyVolume = () => {
      triggerAutoClose();
    };
    window.addEventListener('xm-player-hotkey-volume', handleHotkeyVolume);
    return () => {
      window.removeEventListener('xm-player-hotkey-volume', handleHotkeyVolume);
    };
  });

  // 内置持久化状态 Hook
  const internal = useStoredVolume({
    storageKey: props.storageKey,
    mutedStorageKey: props.mutedStorageKey,
    defaultVolume: props.defaultVolume,
    defaultMuted: props.defaultMuted,
    syncAcrossTabs: props.syncAcrossTabs,
  });

  const sanitizeVolume = (v: unknown, fallback = 0.8): number => {
    const n = typeof v === 'number' ? v : Number(v);
    if (!Number.isFinite(n)) return fallback;
    return Math.max(0, Math.min(1, n));
  };

  const isControlledVolume = () =>
    props.volume !== undefined && props.volume !== null && Number.isFinite(Number(props.volume));
  const isControlledMuted = () => props.isMuted !== undefined;
  const currentVolume = () =>
    sanitizeVolume(isControlledVolume() ? props.volume : internal.volume(), 0.8);
  const currentMuted = () => (isControlledMuted() ? Boolean(props.isMuted) : internal.isMuted());

  const isVertical = () => props.orientation !== 'horizontal';
  const isPopover = () => props.mode !== 'inline';
  const isLightPopup = () => (props.popupVariant ?? 'light') === 'light';
  const effectiveVolume = createMemo(() => (currentMuted() ? 0 : currentVolume()));
  const volumePct = createMemo(() => Math.round(effectiveVolume() * 100));
  const activeColor = () => props.brandColor || 'linear-gradient(to top, #ef4444, #f43f5e)';

  const triggerAutoClose = () => {
    if (!isPopover()) return;
    setIsOpen(true);
    if (autoCloseTimer) clearTimeout(autoCloseTimer);
    autoCloseTimer = setTimeout(() => {
      if (!isDragging() && !isHovered()) setIsOpen(false);
    }, 1500);
  };

  const handleVolumeChange = (next: number) => {
    if (!isControlledVolume()) {
      internal.setVolume(next);
    } else if (props.storageKey) {
      saveVolume(next, resolveStorageKeys(props.storageKey, props.mutedStorageKey).volKey);
    }
    props.onVolumeChange?.(next);
  };

  const handleToggleMute = () => {
    if (!isControlledMuted()) {
      internal.toggleMute();
    } else if (props.storageKey) {
      saveMuted(!props.isMuted, resolveStorageKeys(props.storageKey, props.mutedStorageKey).muteKey);
    }
    props.onToggleMute?.();
  };

  // 滚轮无级线性调音（须非 passive 监听，否则 preventDefault 会报错）
  const handleWheel = (e: WheelEvent) => {
    if (e.cancelable) e.preventDefault();
    e.stopPropagation();
    const step = Number.isFinite(Number(props.step)) && Number(props.step) > 0 ? Number(props.step) : 0.05;
    const delta = e.deltaY < 0 ? step : -step;
    const next = Math.max(0, Math.min(1, Math.round((currentVolume() + delta) * 100) / 100));
    if (!Number.isFinite(next)) return;
    if (currentMuted() && delta > 0) handleToggleMute();
    handleVolumeChange(next);
    triggerAutoClose();
  };

  // 计算指针相对于滑轨的音量数值
  const updateVolumeFromPointer = (clientX: number, clientY: number) => {
    if (!trackRef) return;
    const rect = trackRef.getBoundingClientRect();
    if (isVertical() ? rect.height <= 0 : rect.width <= 0) return;
    const ratio = isVertical()
      ? (rect.bottom - Math.max(rect.top, Math.min(rect.bottom, clientY))) / rect.height
      : (Math.max(rect.left, Math.min(rect.right, clientX)) - rect.left) / rect.width;
    if (!Number.isFinite(ratio)) return;
    const next = Math.round(Math.max(0, Math.min(1, ratio)) * 100) / 100;
    if (!Number.isFinite(next)) return;
    if (currentMuted() && next > 0) handleToggleMute();
    handleVolumeChange(next);
  };

  // 轨道按下与连续拖拽
  const handleTrackMouseDown = (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
    if (autoCloseTimer) clearTimeout(autoCloseTimer);
    updateVolumeFromPointer(e.clientX, e.clientY);

    const onMouseMove = (evt: MouseEvent) => { evt.preventDefault(); updateVolumeFromPointer(evt.clientX, evt.clientY); };
    const onMouseUp = () => {
      setIsDragging(false);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      triggerAutoClose();
    };
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  const volumeIconClass = createMemo(() => {
    if (currentMuted() || effectiveVolume() === 0) return 'i-carbon-volume-mute';
    return effectiveVolume() < 0.5 ? 'i-carbon-volume-down' : 'i-carbon-volume-up';
  });

  const tooltipText = createMemo(() =>
    currentMuted() ? '点击取消静音（滚轮调音）' : `音量 ${volumePct()}%（单击静音，滚轮调节）`
  );

  const boundWheelEls = new WeakSet<HTMLElement>();
  const wheelCleanups = new Set<() => void>();
  onCleanup(() => {
    wheelCleanups.forEach((fn) => fn());
    wheelCleanups.clear();
  });

  // 禁止在 ref 回调内直接调用 onCleanup（Solid 2.0 作用域禁令），统一挂载到组件级清理集合
  const bindNonPassiveWheel = (el: HTMLElement | undefined) => {
    if (!el || boundWheelEls.has(el)) return;
    boundWheelEls.add(el);
    const onWheel = (e: WheelEvent) => handleWheel(e);
    el.addEventListener('wheel', onWheel, { passive: false });
    wheelCleanups.add(() => el.removeEventListener('wheel', onWheel));
  };

  // 滑轨核心 DOM
  const renderTrack = () => (
    <div
      ref={trackRef}
      class="relative flex justify-end items-center cursor-pointer touch-none select-none"
      style={isVertical() ? { width: '18px', height: '84px', 'flex-direction': 'column', margin: '6px 0' } : { width: '84px', height: '18px', 'flex-direction': 'row', margin: '0 8px' }}
      onMouseDown={handleTrackMouseDown}
    >
      <div
        class="rounded-full transition-colors"
        style={{
          width: isVertical() ? '8px' : '100%',
          height: isVertical() ? '100%' : '8px',
          background: isLightPopup() ? '#e5e7eb' : 'rgba(255, 255, 255, 0.24)',
          border: isLightPopup() ? '1px solid #d1d5db' : '1px solid rgba(255, 255, 255, 0.12)',
        }}
      />
      <div
        class="absolute rounded-full pointer-events-none transition-[height,width] duration-75"
        style={isVertical() ? {
          bottom: '0', width: '8px', height: `${volumePct()}%`,
          background: currentMuted()
            ? (isLightPopup() ? '#9ca3af' : 'rgba(255, 255, 255, 0.35)')
            : activeColor(),
          'box-shadow': currentMuted() || isLightPopup() ? 'none' : '0 0 10px rgba(239, 68, 68, 0.65)',
        } : {
          left: '0', height: '8px', width: `${volumePct()}%`,
          background: currentMuted()
            ? (isLightPopup() ? '#9ca3af' : 'rgba(255, 255, 255, 0.35)')
            : activeColor(),
          'box-shadow': currentMuted() || isLightPopup() ? 'none' : '0 0 10px rgba(239, 68, 68, 0.65)',
        }}
      />
      <div
        class="absolute w-[16px] h-[16px] rounded-full bg-white pointer-events-none transition-transform"
        style={{
          [isVertical() ? 'bottom' : 'left']: `calc(${volumePct()}% - 8px)`,
          transform: isDragging() ? 'scale(1.25)' : 'scale(1)',
          'box-shadow': isLightPopup()
            ? '0 1px 4px rgba(0, 0, 0, 0.2), 0 0 0 1px #e5e7eb'
            : '0 2px 8px rgba(0, 0, 0, 0.75), 0 0 0 1px rgba(255, 255, 255, 0.9)',
        }}
      />
    </div>
  );

  const renderMiniMuteBtn = () => (
    <button
      type="button"
      class={
        isLightPopup()
          ? 'w-6 h-6 flex items-center justify-center rounded-md border-none bg-transparent cursor-pointer transition-colors text-[#4b5563] hover:text-[#111827] hover:bg-[#f3f4f6] shrink-0'
          : 'w-6 h-6 flex items-center justify-center rounded-md border-none bg-transparent cursor-pointer transition-colors text-[rgba(255,255,255,0.7)] hover:text-white hover:bg-[rgba(255,255,255,0.12)] shrink-0'
      }
      onClick={(e) => { e.stopPropagation(); handleToggleMute(); }}
      aria-label={currentMuted() ? '取消静音' : '静音'}
    >
      <span
        class={`${volumeIconClass()} text-sm block`}
        style={{ color: currentMuted() ? 'var(--brand, #ef4444)' : undefined }}
      />
    </button>
  );

  const popupLabelColor = () =>
    (currentMuted() ? 'var(--brand, #ef4444)' : isLightPopup() ? '#374151' : 'rgba(255, 255, 255, 0.85)');
  const defaultBtnColorClass = () => (isLightPopup() ? 'text-gray-600 hover:text-[var(--brand,#e11d48)]' : 'text-[rgba(255,255,255,0.85)] hover:text-white');

  // 浮层内部胶囊卡片内容（独立组件边界，避免音量变化触发 Popover content 整棵重建）
  const VolumePopupContent = () => (
    <div
      ref={bindNonPassiveWheel}
      class={`flex select-none ${isVertical() ? 'flex-col items-center justify-between py-3 px-2 rounded-2xl' : 'items-center justify-between px-3 py-2 rounded-2xl'}`}
      style={{
        ...(isLightPopup() ? POPUP_LIGHT_STYLE : POPUP_GLASS_STYLE),
        width: isVertical() ? '44px' : '176px',
        height: isVertical() ? '154px' : '42px',
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <Show when={isVertical()}>
        <span class="text-[11px] font-semibold tracking-tight leading-none text-center select-none" style={{ color: popupLabelColor() }}>
          {currentMuted() ? '静音' : `${volumePct()}%`}
        </span>
      </Show>
      <Show when={!isVertical()}>{renderMiniMuteBtn()}</Show>
      {renderTrack()}
      <Show when={isVertical()}>{renderMiniMuteBtn()}</Show>
      <Show when={!isVertical() && props.showPercent !== false}>
        <span class="text-[11px] font-semibold tracking-tight leading-none text-right select-none w-7 shrink-0" style={{ color: popupLabelColor() }}>
          {currentMuted() ? '静音' : `${volumePct()}%`}
        </span>
      </Show>
    </div>
  );

  return (
    <Show when={!isPopover()} fallback={
      <Popover trigger="hover" placement={props.placement ?? 'top'} showArrow={false} plain={true} open={isOpen()}
        onOpenChange={(v) => { setIsHovered(v); if (!isDragging()) setIsOpen(v); }} noPadding={true} content={<VolumePopupContent />}>
        <button ref={bindNonPassiveWheel} type="button"
          class={`lyric-btn shrink-0 cursor-pointer flex items-center justify-center transition-colors border-none bg-transparent ${defaultBtnColorClass()} ${props.class || ''}`}
          onClick={(e) => { e.stopPropagation(); handleToggleMute(); }} onMouseDown={(e) => e.preventDefault()} aria-label={tooltipText()}>
          <span class={`${volumeIconClass()} text-base block`} style={{ color: currentMuted() ? 'var(--brand-primary, #ef4444)' : props.iconColor }} />
        </button>
      </Popover>
    }>
      <div ref={bindNonPassiveWheel} class={`xm-volume-inline flex items-center ${isVertical() ? 'flex-col' : 'flex-row'} ${props.class || ''}`}>
        <button type="button" class={`lyric-btn shrink-0 cursor-pointer flex items-center justify-center transition-colors border-none bg-transparent ${defaultBtnColorClass()}`}
          onClick={(e) => { e.stopPropagation(); handleToggleMute(); }} aria-label={tooltipText()}>
          <span class={`${volumeIconClass()} text-base block`} style={{ color: currentMuted() ? 'var(--brand-primary, #ef4444)' : props.iconColor }} />
        </button>
        {renderTrack()}
        <Show when={props.showPercent !== false}>
          <span class={`text-[11px] font-medium select-none ${isLightPopup() ? 'text-[#4b5563]' : 'text-[rgba(255,255,255,0.75)]'}`}>
            {currentMuted() ? '静音' : `${volumePct()}%`}
          </span>
        </Show>
      </div>
    </Show>
  );
}
