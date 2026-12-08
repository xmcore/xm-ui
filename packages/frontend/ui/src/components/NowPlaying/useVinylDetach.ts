/**
 * useVinylDetach — VinylDisc 内部使用的「长按拖到桌面」适配。
 * 驱动句柄在首次按下时才创建（列表里成百上千张唱片零常驻开销），拖出期间把外观变化同步给桌面悬浮件。
 */
import { createEffect, createSignal, onCleanup, onSettled } from '../../utils/solidCompat';
import {
  vinylDetachClickOwned,
  vinylDetachDriver,
  vinylDetachShouldReconcile,
  type VinylDetachAction,
  type VinylDetachHandle,
  type VinylDetachPayload,
  type VinylDetachState,
} from './vinylDetach';

export interface UseVinylDetachOptions {
  enabled: () => boolean;
  getElement: () => HTMLElement | undefined;
  /** 不含 actions 的外观数据 */
  getAppearance: () => Omit<VinylDetachPayload, 'actions'>;
  actions: () => VinylDetachAction[] | undefined;
  onClick: () => void;
  onDblClick: () => void;
  onSeek?: (progress: number) => void;
}

export function useVinylDetach(opts: UseVinylDetachOptions) {
  const [state, setState] = createSignal<VinylDetachState>('docked');
  const [offset, setOffset] = createSignal({ x: 0, y: 0 });
  let handle: VinylDetachHandle | null = null;
  /** 拖出当刻的曲目；虚拟列表复用槽位后会改掉 appearance，桌面唱片不得跟随 */
  let sessionTrackId: string | undefined;
  let frozenAppearance: Omit<VinylDetachPayload, 'actions'> | undefined;

  createEffect(
    () => {
      const s = state();
      const capture =
        s === 'detached' && !sessionTrackId ? opts.getAppearance() : undefined;
      return { s, capture };
    },
    ({ s, capture }) => {
      if (capture) {
        sessionTrackId = capture.id;
        frozenAppearance = { ...capture };
      }
      if (s === 'docked') {
        sessionTrackId = undefined;
        frozenAppearance = undefined;
      }
    },
  );

  const resolveAppearance = (): Omit<VinylDetachPayload, 'actions'> => {
    const s = state();
    const cur = opts.getAppearance();
    if ((s === 'detached' || s === 'returning') && sessionTrackId && frozenAppearance) {
      if (cur.id !== sessionTrackId) return frozenAppearance;
    }
    return cur;
  };

  const buildPayload = (): VinylDetachPayload => ({
    ...resolveAppearance(),
    actions: (opts.actions() || []).map(({ key, icon, label }) => ({ key, icon, label })),
  });

  const getPayload = (): VinylDetachPayload => buildPayload();

  const ensureHandle = () => {
    if (handle) return handle;
    const driver = vinylDetachDriver();
    if (!driver) return null;
    const initialActions = opts.actions() || [];
    handle = driver({
      getElement: opts.getElement,
      getPayload,
      onState: setState,
      onOffset: (x, y) => setOffset((prev) => (prev.x === x && prev.y === y ? prev : { x, y })),
      onAction: (action) => {
        const st = state();
        const owned =
          (st === 'detached' || st === 'returning') &&
          vinylDetachClickOwned() &&
          (action === 'click' || action === 'dblclick');
        if (!owned) {
          if (action === 'click') opts.onClick();
          else if (action === 'dblclick') opts.onDblClick();
          else if (action.startsWith('seek:')) {
            const pct = Number(action.slice(5));
            if (Number.isFinite(pct)) opts.onSeek?.(Math.max(0, Math.min(1, pct)));
          } else initialActions.find((a) => a.key === action)?.onAction();
        }
        if (action === 'click' || action === 'dblclick' || action.startsWith('seek:')) {
          const push = () => handle?.sync(buildPayload());
          push();
          setTimeout(push, 80);
          setTimeout(push, 400);
          setTimeout(push, 1200);
        }
      },
    });
    return handle;
  };

  // 仅在已拖出时追踪外观数据；apply 只推快照，禁止在 apply 内再次 getPayload
  createEffect(
    () => {
      const s = state();
      if (s !== 'detached' && s !== 'pending') return null;
      return buildPayload();
    },
    (snapshot) => {
      if (snapshot) handle?.sync(snapshot);
    },
  );

  onCleanup(() => {
    handle?.dispose();
    handle = null;
  });

  // 桌面已有本会话、列表项因滚动再次挂载时：恢复占位与状态同步（不重复拖出）
  onSettled(() => {
    if (!opts.enabled()) return;
    const trackId = opts.getAppearance().id;
    void vinylDetachShouldReconcile(trackId).then((onDesktop) => {
      if (!onDesktop || state() === 'detached' || state() === 'returning') return;
      ensureHandle();
    });
  });

  const showPlaceholder = () => {
    const s = state();
    if (s !== 'detached' && s !== 'returning') return false;
    const curId = opts.getAppearance().id?.trim();
    if (sessionTrackId && curId && curId !== sessionTrackId) return false;
    return true;
  };

  return {
    state,
    offset,
    /** 已装驱动且允许拖出：外层据此声明 no-drag，避免按住唱片时触发窗口拖动 */
    enabled: () => opts.enabled() && !!vinylDetachDriver(),
    /** 桌面仍持有会话（含飞回途中）；不等于「本格应显示占位」 */
    away: () => state() === 'detached' || state() === 'returning',
    /** 仅原曲目格子显示虚线占位；虚拟列表复用到其它歌时关闭，避免错位叠盖 */
    showPlaceholder,
    onPointerDown: (e: PointerEvent) => {
      if (e.button !== 0 || e.pointerType === 'touch' || !opts.enabled()) return;
      ensureHandle()?.onPointerDown(e);
    },
    recall: () => handle?.recall(),
  };
}
