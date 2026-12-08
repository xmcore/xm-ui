import { useOverscrollPull } from '../hooks/useOverscrollPull';

export interface OverscrollTabSwitchOptions {
  enabled: () => boolean;
  container: () => HTMLElement | undefined;
  onTrigger: (power: number) => void;
  threshold?: number;
}

function findActiveScrollable(root: HTMLElement): HTMLElement | null {
  const views = Array.from(root.querySelectorAll<HTMLElement>('.xm-keep-alive-view')).filter(
    (el) => el.offsetParent !== null && getComputedStyle(el).display !== 'none'
  );
  for (const view of views) {
    const candidates = [
      ...Array.from(
        view.querySelectorAll<HTMLElement>('.xm-page-scaffold-body, .xm-scrollbar, [data-xm-scroll-container="true"]')
      ),
      view,
    ];
    for (const el of candidates) {
      if (el.offsetParent !== null && el.scrollHeight > el.clientHeight + 2) {
        return el;
      }
    }
  }
  return null;
}

/**
 * useOverscrollTabSwitch — 触底过冲上拉切 Tab 手势服务
 *
 * 基于通用 useOverscrollPull({ direction: 'up' })，
 * 仅当当前视图已滚到底部时，继续向上拉动才进入阻尼蓄力态（0~72px 不误触），
 * 达到阈值或高速度甩动后释放触发 onTrigger(power)。
 */
export function useOverscrollTabSwitch(options: OverscrollTabSwitchOptions) {
  return useOverscrollPull({
    direction: 'up',
    enabled: options.enabled,
    container: options.container,
    resolveScrollable: findActiveScrollable,
    threshold: options.threshold ?? 72,
    maxPull: 120,
    damping: 0.55,
    onTrigger: options.onTrigger,
  });
}
