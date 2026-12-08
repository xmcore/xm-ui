import { onSettled, createSignal, type JSX, Show, createTrackedEffect } from '../utils/solidCompat';
import { xmZVar } from '@xmcore/tokens';
import { useDropdownPlacement } from './XmDropdownPanel.position';

export interface XmDropdownPanelContext {
  open: () => boolean;
  toggle: () => void;
  close: () => void;
}

export interface XmDropdownPanelProps {
  /** 触发器元素或渲染函数 */
  trigger: JSX.Element | ((ctx: XmDropdownPanelContext) => JSX.Element);
  /** 下拉面板业务内容插槽 (Slot) */
  children: JSX.Element | ((ctx: { close: () => void }) => JSX.Element);
  /** 是否展开（受控模式） */
  open?: boolean;
  /** 默认展开（非受控模式） */
  defaultOpen?: boolean;
  /** 展开状态变更回调 */
  onOpenChange?: (open: boolean) => void;
  /** 对齐方向，默认 left */
  align?: 'left' | 'right' | 'center';
  /** 触发方式，默认 click */
  triggerType?: 'click' | 'hover';
  /** 是否自适应铺满宽度 (block 模式) */
  block?: boolean;
  /** 容器自定义 class */
  class?: string;
  /** 下拉面板自定义 class */
  panelClass?: string;
  /** 下拉面板内联样式 */
  panelStyle?: JSX.CSSProperties | string;
  /** 点击外部是否自动关闭，默认 true */
  closeOnClickOutside?: boolean;
  /** 按 ESC 是否自动关闭，默认 true */
  closeOnEsc?: boolean;
  /** 点击面板内部是否阻断关闭（默认 true，若为 false 则面板内点击也关闭） */
  preventContentClose?: boolean;
  /** 互斥组标识，同组（或全局）下打开某一面板将自动关闭其余已打开面板 */
  group?: string;
  /** 点击外部时忽略的 CSS 选择器列表（如 Popconfirm 弹层、确认弹窗等） */
  ignoreSelectors?: string[];
  /** 自定义 z-index，默认遵循设计令牌 dropdown 层级 */
  zIndex?: number | string;
  /** DOM 常驻保活（展开后不销毁 DOM 节点，仅切换显示显隐，实现复杂大字典 0ms 秒开） */
  keepAlive?: boolean;
  /** 是否展示指向触发元素的小三角箭头，默认 true */
  showArrow?: boolean;
  /** 小三角自定义 class */
  arrowClass?: string;
  /** 小三角背景色，默认自动检测 */
  arrowBg?: string;
  /** 小三角边框色，默认自动检测 */
  arrowBorder?: string;
  /** 小三角水平偏移距离（默认按对齐方向自适应，如 align=right 默认右偏 32px） */
  arrowOffset?: string | number;
  /** 是否启用智能容器避让与自动翻转边界约束，默认 true */
  autoAvoidOverflow?: boolean;
  /** 根容器 DOM 引用 */
  ref?: HTMLDivElement | ((el: HTMLDivElement) => void);
}

let dropdownUidCounter = 0;

/**
 * XmDropdownPanel — 通用下拉容器顶级组件
 *
 * 统一解决全系统所有复杂下拉、选择器、气泡面板的以下关键痛点：
 * 1. 采用原生 Capture 捕获阶段事件监听，100% 杜绝点击外部关不掉问题；
 * 2. 具备 Slot 插槽模式，任意业务内容均可无缝嵌入；
 * 3. 内置同组与全局自动互斥关闭机制，消除多下拉面板重叠打架；
 * 4. 内置 ESC 键盘快捷键监听与可选的高性能 DOM 保活 (keepAlive)；
 * 5. 顶嵌自适应指示小三角（Arrow Pointer），与弹窗描边无缝合二为一，避免被内部 overflow-hidden 截断。
 */
export function XmDropdownPanel(props: XmDropdownPanelProps) {
  const instanceId = `xm-dp-${++dropdownUidCounter}`;
  const [internalOpen, setInternalOpen] = createSignal(Boolean(props.defaultOpen));
  const [hasEverOpened, setHasEverOpened] = createSignal(Boolean(props.open || props.defaultOpen));

  let containerRef: HTMLDivElement | undefined;
  let panelRef: HTMLDivElement | undefined;

  const isControlled = () => props.open !== undefined;
  const isOpen = () => (isControlled() ? Boolean(props.open) : internalOpen());

  const setOpenState = (next: boolean) => {
    if (next && !hasEverOpened()) {
      setHasEverOpened(true);
    }
    if (!isControlled()) {
      setInternalOpen(next);
    }
    props.onOpenChange?.(next);

    if (next && typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('xm:dropdown-open', {
          detail: { id: instanceId, group: props.group || '__default__' },
        })
      );
    }
  };

  createTrackedEffect(() => {
    if (props.open && !hasEverOpened()) {
      setHasEverOpened(true);
    }
  });

  const toggle = () => setOpenState(!isOpen());
  const close = () => setOpenState(false);

  // 1. 监听外部点击（利用捕获阶段 capture: true，保证不被任何子节点的 stopPropagation 阻断）
  onSettled(() => {
    const handleClickOutside = (e: Event) => {
      if (props.closeOnClickOutside === false || !isOpen()) return;
      const target = e.target as Node;
      if (!target) return;

      // 若点击在容器自身或其子树内，不触发外部关闭
      if (containerRef && containerRef.contains(target)) return;

      // 保护特定的 Portal 弹出层（例如 Popconfirm 确认框、时间日期浮层）
      if (target instanceof Element) {
        if (target.closest('.xm-popconfirm-popup') || target.closest('[data-xm-ignore-click-outside]')) return;
        const containerDialog = containerRef?.closest('.xm-dialog-card, .xm-drawer-content, [role="dialog"]');
        const targetDialog = target.closest('.xm-dialog-card, .xm-drawer-content, [role="dialog"]');
        if (!containerDialog && (target.closest('.xm-dialog-mask') || targetDialog)) return;
        if (containerDialog && targetDialog && containerDialog !== targetDialog) return;
        if (props.ignoreSelectors?.some((sel) => target.closest(sel))) return;
      }

      setOpenState(false);
    };

    // 2. 键盘 ESC 快捷关闭
    const handleKeyDown = (e: KeyboardEvent) => {
      if (props.closeOnEsc !== false && isOpen() && e.key === 'Escape') {
        setOpenState(false);
      }
    };

    // 3. 互斥广播协同：同一 group 打开时，自动关闭当前面板
    const handleOtherDropdownOpen = (e: Event) => {
      const detail = (e as CustomEvent<{ id: string; group: string }>).detail;
      if (detail && detail.id !== instanceId) {
        const myGroup = props.group || '__default__';
        if (myGroup === '__default__' || myGroup === detail.group) {
          setOpenState(false);
        }
      }
    };

    // 4. 全局强制关闭广播（如弹出升级弹窗、跳转收银台等）
    const handleForceClose = (e?: Event) => {
      const detail = (e as CustomEvent<{ except?: string }> | undefined)?.detail;
      if (!detail?.except || (props.group && detail.except !== props.group)) {
        setOpenState(false);
      }
    };

    const EVTS: [string, EventListener, boolean?][] = [
      ['pointerdown', handleClickOutside as EventListener, true],
      ['mousedown', handleClickOutside as EventListener, true],
      ['keydown', handleKeyDown as EventListener, true],
      ['xm:dropdown-open', handleOtherDropdownOpen as EventListener],
      ['show-upgrade-modal', handleForceClose as EventListener],
      ['close-global-dropdowns', handleForceClose as EventListener],
      ['xm:close-header-dropdowns', handleForceClose as EventListener],
      ['xm-open-subscription', handleForceClose as EventListener],
    ];
    if (typeof document !== 'undefined') {
      EVTS.slice(0, 3).forEach(([e, fn, cap]) => document.addEventListener(e, fn, cap));
      EVTS.slice(3).forEach(([e, fn]) => window.addEventListener(e, fn));
    }
    // Solid 2：onSettled 必须 return disposer（禁止 onCleanup），否则跨 Hub 导航监听器泄漏 → GRAPH_GROWTH
    return () => {
      if (typeof document !== 'undefined') {
        EVTS.slice(0, 3).forEach(([e, fn, cap]) => document.removeEventListener(e, fn, cap));
        EVTS.slice(3).forEach(([e, fn]) => window.removeEventListener(e, fn));
      }
    };
  });

  // 智能边界避让、自动翻转与小三角自适应对齐
  const {
    effectiveAlign,
    alignClass,
    panelShiftX,
    arrowStyle,
  } = useDropdownPlacement({
    props,
    isOpen,
    getContainerRef: () => containerRef,
    getPanelRef: () => panelRef,
  });

  const ctx: XmDropdownPanelContext = { open: isOpen, toggle, close };
  const renderTrigger = () => (typeof props.trigger === 'function' ? (props.trigger as (c: XmDropdownPanelContext) => JSX.Element)(ctx) : props.trigger);
  const renderContent = () => (typeof props.children === 'function' ? (props.children as (c: { close: () => void }) => JSX.Element)({ close }) : props.children);
  const isHoverTrigger = () => props.triggerType === 'hover';

  const isFullWidth = () => Boolean(props.block || props.class?.includes('w-full'));

  return (
    <div
      ref={(el) => {
        containerRef = el;
        if (typeof (props as any).ref === 'function') (props as any).ref(el);
        else if ((props as any).ref) (props as any).ref = el;
      }}
      class={`relative items-center ${isFullWidth() ? 'flex w-full min-w-0' : 'inline-flex shrink-0'} ${props.class || ''}`}
      onMouseEnter={() => isHoverTrigger() && setOpenState(true)}
      onMouseLeave={() => isHoverTrigger() && setOpenState(false)}
    >
      {/* 触发区域 */}
      <div
        class={`items-center cursor-pointer select-none ${isFullWidth() ? 'flex w-full min-w-0' : 'inline-flex'}`}
        onClick={(e: MouseEvent) => {
          if (isHoverTrigger()) return;
          const target = e.target as HTMLElement | null;
          if (target?.closest('[data-dropdown-no-toggle="true"]')) return;
          toggle();
        }}
      >
        {renderTrigger()}
      </div>

      {/* 下拉面板外层容器（承载定位、z-index、小三角箭头） */}
      <Show when={props.keepAlive ? hasEverOpened() : isOpen()}>
        <div
          class={`absolute top-full mt-2.5 ${alignClass()} animate-in fade-in-50 zoom-in-95 transition-all select-auto no-drag ${props.keepAlive && !isOpen() ? 'hidden' : 'flex flex-col'}`}
          data-tauri-drag-region="false"
          style={{
            'z-index': props.zIndex || xmZVar('dropdown'),
            ...(panelShiftX()
              ? {
                  transform:
                    effectiveAlign() === 'center'
                      ? `translateX(calc(-50% + ${panelShiftX()}px))`
                      : `translateX(${panelShiftX()}px)`,
                }
              : {}),
          }}
        >
          {/* 🎯 顶部指示小三角：与弹窗面板无缝合二为一，描边自适应贯通 */}
          <Show when={props.showArrow !== false}>
            <div class={`xm-dropdown-arrow ${props.arrowClass || ''}`} style={arrowStyle()} />
          </Show>

          {/* 下拉面板内容容器 */}
          <div
            ref={panelRef}
            class={`flex flex-col relative z-10 no-drag ${props.panelClass || ''}`}
            data-tauri-drag-region="false"
            style={{ ...(typeof props.panelStyle === 'object' ? props.panelStyle : {}) }}
            onClick={(e) => {
              if (props.preventContentClose !== false) e.stopPropagation();
            }}
          >
            {renderContent()}
          </div>
        </div>
      </Show>
    </div>
  );
}

export default XmDropdownPanel;
