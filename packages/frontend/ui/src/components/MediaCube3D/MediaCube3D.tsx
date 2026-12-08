/**
 * MediaCube3D.tsx — 3D 立体媒体魔方总装中枢
 * 遵循 docs/standards/solidjs-2-import-rules.md
 * 单文件严格死锁 ≤ 300 行红线
 */
import { createSignal, createMemo, onCleanup, onSettled, createEffect, For } from '../../utils/solidCompat';
import { useKeepAliveActive } from '../KeepAlive';
import { MediaCubeFace } from './MediaCubeFace';
import { CUBE_FACE_IDS, resolveCubeFaceCovers, type MediaCube3DProps } from './types';

export function MediaCube3D(props: MediaCube3DProps) {
  // 3D 旋转角度状态 (X 轴仰角, Y 轴偏航角)
  const [rotX, setRotX] = createSignal(-12);
  const [rotY, setRotY] = createSignal(24);
  const [isDragging, setIsDragging] = createSignal(false);
  const [isHovered, setIsHovered] = createSignal(false);

  const isKeepAliveActive = useKeepAliveActive();
  const isComponentActive = () => {
    if (props.active !== undefined) {
      return typeof props.active === 'function' ? props.active() : Boolean(props.active);
    }
    return isKeepAliveActive();
  };

  let stageRef: HTMLDivElement | undefined;
  let rafId: number | null = null;
  let lastTime = 0;
  let dragStartX = 0;
  let dragStartY = 0;
  let startRotX = 0;
  let startRotY = 0;

  onSettled(() => {
    import('./MediaCube3D.css');
  });

  const cubeSize = () => props.size ?? 280;
  const isPlaying = () => Boolean(props.isPlaying);
  const rhythmEnergy = () => Math.max(0, Math.min(1, props.rhythmEnergy ?? 0));
  const autoRotate = () => props.autoRotate !== false;
  const rotateSpeed = () => props.rotateSpeed ?? 1.0;

  // 6 个面的封面地址自适应解析
  const faceCovers = createMemo(() => resolveCubeFaceCovers(props.covers));

  // ════ 3D 物理与音律驱动自转循环 (rAF) ════
  const loop = (time: number) => {
    if (typeof document !== 'undefined' && document.hidden) {
      rafId = null;
      return;
    }
    if (!isComponentActive()) {
      rafId = null;
      return;
    }

    if (!lastTime) lastTime = time;
    const dt = Math.min((time - lastTime) / 1000, 0.1);
    lastTime = time;

    if (!isDragging() && !isHovered() && autoRotate()) {
      // 播放时旋转速度明显提升，并叠加当前音律瞬时能量 (Beat Impact)
      const baseVel = isPlaying() ? 28 * rotateSpeed() : 6 * rotateSpeed();
      const rhythmBoost = isPlaying() ? rhythmEnergy() * 45 : 0;
      const speed = baseVel + rhythmBoost;

      setRotY((prev) => (prev + speed * dt) % 360);

      // 微妙的 X 轴浮沉呼吸 (悬浮波浪感)
      const bobbing = Math.sin(time * 0.0018) * (isPlaying() ? 4 : 2);
      setRotX(-12 + bobbing);
    }

    rafId = requestAnimationFrame(loop);
  };

  const checkAndRunLoop = () => {
    if (isComponentActive() && !(typeof document !== 'undefined' && document.hidden)) {
      if (!rafId) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(loop);
      }
    } else {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }
  };

  createEffect(
    () => isComponentActive(),
    (active) => {
      if (active) checkAndRunLoop();
      else if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }
  );

  onSettled(() => {
    checkAndRunLoop();
    const onVisibility = () => checkAndRunLoop();
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', onVisibility);
    }
    return () => {
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', onVisibility);
      }
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };
  });

  // ════ 鼠标 / 触控交互拖拽系统 ════
  const handlePointerDown = (e: PointerEvent) => {
    if (props.interactive === false) return;
    if ((e.target as HTMLElement)?.closest('button, a, input')) return;

    setIsDragging(true);
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    startRotX = rotX();
    startRotY = rotY();

    (e.currentTarget as HTMLElement)?.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e: PointerEvent) => {
    if (!isDragging()) return;
    const deltaX = e.clientX - dragStartX;
    const deltaY = e.clientY - dragStartY;

    // 0.4 灵敏度因数
    setRotY((startRotY + deltaX * 0.45) % 360);
    // 约束俯仰角避免翻转倒置失真
    const nextX = Math.max(-85, Math.min(85, startRotX - deltaY * 0.45));
    setRotX(nextX);
  };

  const handlePointerUp = (e: PointerEvent) => {
    if (!isDragging()) return;
    setIsDragging(false);
    try {
      (e.currentTarget as HTMLElement)?.releasePointerCapture?.(e.pointerId);
    } catch {}
  };

  // 伴随音律能量的动态脉冲缩放比例
  const currentScale = () => {
    if (!isPlaying()) return 1.0;
    return 1.0 + rhythmEnergy() * 0.08;
  };

  return (
    <div
      ref={stageRef}
      class={`xm-media-cube-stage no-drag ${props.class || ''}`}
      style={{
        '--cube-size': `${cubeSize()}px`,
        '--cube-perspective': `${props.perspective ?? 1200}px`,
        '--cube-glow-color': props.glowColor || 'var(--brand, #e11d48)',
        ...(typeof props.style === 'object' ? props.style : {}),
      }}
      onPointerEnter={() => setIsHovered(true)}
      onPointerLeave={() => setIsHovered(false)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      {/* 底部悬浮投影与全息能量光环 */}
      <div
        class="xm-cube-pedestal"
        style={{
          transform: `translateX(-50%) rotateX(75deg) scale(${currentScale()})`,
          opacity: isPlaying() ? 0.9 : 0.45,
        }}
      >
        <div class="xm-cube-pedestal-ring" />
      </div>

      {/* 3D 整体缩放与弹性容器 */}
      <div
        class="xm-media-cube-wrapper"
        style={{
          transform: `scale(${currentScale()})`,
        }}
      >
        {/* 3D 旋转体核心 */}
        <div
          class="xm-media-cube-body"
          style={{
            transform: `rotateX(${rotX()}deg) rotateY(${rotY()}deg)`,
          }}
        >
          <For keyed={false} each={CUBE_FACE_IDS}>
            {(faceId) => {
              const cover = createMemo(() => faceCovers()[faceId]);
              const faceConf = createMemo(() => props.faces?.[faceId]);
              const slotContent = createMemo(() => props.slots?.[faceId] ?? faceConf()?.slot);

              return (
                <MediaCubeFace
                  face={faceId()}
                  config={faceConf()}
                  coverUrl={cover()}
                  isPlaying={isPlaying()}
                  showGlow={props.showGlow}
                  showCornerAnchors={props.showCornerAnchors}
                  showFaceBorder={props.showFaceBorder}
                  glowColor={props.glowColor}
                  slot={slotContent()}
                  onClick={props.onClickFace}
                />
              );
            }}
          </For>
        </div>
      </div>
    </div>
  );
}
