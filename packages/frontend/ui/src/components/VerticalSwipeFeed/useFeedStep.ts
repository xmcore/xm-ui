import { createEffect, createSignal } from 'solid-js';

/** 滚轮、方向键与上下滑动一次只切换一条，滑动过程画面跟手。 */
export function useFeedStep(count: () => number, index: () => number, setIndex: (n: number) => void) {
  const [root, setRoot] = createSignal<HTMLElement | null>(null);
  const [dragY, setDragY] = createSignal(0);
  const [dragging, setDragging] = createSignal(false);
  const [glide, setGlide] = createSignal(false);
  let locked = false;

  const step = (dir: number) => {
    if (locked || dragging()) return;
    const total = count();
    if (total <= 1) return;
    const next = Math.min(total - 1, Math.max(0, index() + dir));
    if (next === index()) return;
    locked = true;
    setIndex(next);
    window.setTimeout(() => {
      locked = false;
    }, 320);
  };

  createEffect(() => root(), (el) => {
    if (!el) return;
    let acc = 0;
    let startX = 0;
    let startY = 0;
    let tracking = false;
    let active = false;
    let pointerId = -1;

    const height = () => el.clientHeight || 1;
    const can = (dir: number) => {
      const total = count();
      const at = index();
      return dir > 0 ? at < total - 1 : at > 0;
    };
    const onWheel = (event: WheelEvent) => {
      if (dragging()) return;
      event.preventDefault();
      acc += event.deltaY;
      if (Math.abs(acc) < 36) return;
      step(acc > 0 ? 1 : -1);
      acc = 0;
    };
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest('input, textarea, [role="dialog"]')) return;
      if (event.key === 'ArrowDown') step(1);
      if (event.key === 'ArrowUp') step(-1);
    };
    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0 || locked) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest('button, a, input, textarea, [data-no-feed-drag]')) return;
      tracking = true;
      active = false;
      pointerId = event.pointerId;
      startX = event.clientX;
      startY = event.clientY;
    };
    const onPointerMove = (event: PointerEvent) => {
      if (!tracking || event.pointerId !== pointerId) return;
      const dx = event.clientX - startX;
      const dy = event.clientY - startY;
      if (!active) {
        if (Math.abs(dy) < 8 || Math.abs(dy) < Math.abs(dx)) return;
        active = true;
        setDragging(true);
      }
      const dir = dy < 0 ? 1 : -1;
      const raw = can(dir) ? dy : dy * 0.28;
      setDragY(raw);
    };
    const finish = (event: PointerEvent) => {
      if (!tracking || event.pointerId !== pointerId) return;
      tracking = false;
      const y = dragY();
      const h = height();
      const commit = active && ((y < -h * 0.18 && can(1)) || (y > h * 0.18 && can(-1)));
      setDragging(false);
      setGlide(true);
      if (!commit) {
        setDragY(0);
        window.setTimeout(() => setGlide(false), 280);
        active = false;
        return;
      }
      const dir = y < 0 ? 1 : -1;
      setDragY(dir === 1 ? -h : h);
      window.setTimeout(() => {
        setGlide(false);
        setIndex(Math.min(count() - 1, Math.max(0, index() + dir)));
        setDragY(0);
        active = false;
        locked = true;
        window.setTimeout(() => {
          locked = false;
        }, 40);
      }, 280);
    };
    el.addEventListener('wheel', onWheel, { passive: false, capture: true });
    el.addEventListener('pointerdown', onPointerDown);
    el.addEventListener('pointermove', onPointerMove);
    el.addEventListener('pointerup', finish);
    el.addEventListener('pointercancel', finish);
    window.addEventListener('keydown', onKey);
    return () => {
      el.removeEventListener('wheel', onWheel, { capture: true } as EventListenerOptions);
      el.removeEventListener('pointerdown', onPointerDown);
      el.removeEventListener('pointermove', onPointerMove);
      el.removeEventListener('pointerup', finish);
      el.removeEventListener('pointercancel', finish);
      window.removeEventListener('keydown', onKey);
    };
  });

  return { setRoot, step, dragY, dragging, glide };
}
