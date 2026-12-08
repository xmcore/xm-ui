import { ParticleEffectType, EngineContext } from '../types';
import { hexToRgb, ALL_2D_PARTICLE_TYPES, createActiveTypeEmitter, createParticleDeckShuffler } from './particlesHelpers';
import { updateAndDrawParticles } from './particlesRenderer';
import { dispatchParticleEffect } from './particlesDispatcher';
import { isTrueMobile } from '@xmcore/utils';

export { hexToRgb, ALL_2D_PARTICLE_TYPES };

export function initParticlesEngine(
  canvas: HTMLCanvasElement, initialType: ParticleEffectType = 'orbit', initialColor = '#a855f7',
  initialBeat = 1.0, initialColors: string[] = [], onActiveTypeChange?: (type: ParticleEffectType) => void,
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  let type = initialType;
  let isRunning = false;
  let animationFrameId: number | null = null;
  let lastSwitchTime = 0;

  // 🎲 2D 粒子特效 Fisher-Yates 洗牌卡池
  const getNextDeckParticle = createParticleDeckShuffler();
  let currentActiveType: ParticleEffectType = initialType === 'random' ? getNextDeckParticle() : initialType;

  const emitActiveType = createActiveTypeEmitter(onActiveTypeChange);
  emitActiveType(currentActiveType);

  const getMultiColor = (index = 0) =>
    engineCtx.colors?.length
      ? engineCtx.colors[index % engineCtx.colors.length]
      : [engineCtx.themeColor, '#ffffff', '#00e5ff', '#ff4081', '#fbbf24'][index % 5];

  const engineCtx: EngineContext = {
    ctx, width: 0, height: 0, cx: 0, cy: 0, discRadius: 0, themeColor: initialColor,
    colors: initialColors,
    beatIntensity: initialBeat,
    particles: [],
    waves: [],
    customFrameCount: 0,
    hexToRgb,
    getMultiColor,
    updateAndDrawParticles: (customUpdater) => updateAndDrawParticles(engineCtx, ctx, customUpdater),
    windSpeed: 0,
    weatherType: 'clear',
    mouse: { x: 0, y: 0, isHover: false, isDown: false, lastX: 0, lastY: 0 },
    currentLyricText: '',
  };

  const isMobile = typeof window !== 'undefined' && isTrueMobile();
  const dpr = isMobile ? 1.0 : Math.min(window.devicePixelRatio || 1, 1.5);

  let cachedRect: DOMRect | null = null;
  let rectRefreshRaf: number | null = null;
  let lastRectTime = 0;

  const scheduleRectRefresh = () => {
    if (rectRefreshRaf !== null || typeof requestAnimationFrame === 'undefined') return;
    rectRefreshRaf = requestAnimationFrame(() => {
      rectRefreshRaf = null;
      cachedRect = canvas.getBoundingClientRect();
      lastRectTime = performance.now();
    });
  };

  const getCanvasRect = () => {
    const now = performance.now();
    if (!cachedRect) {
      cachedRect = canvas.getBoundingClientRect();
      lastRectTime = now;
    } else if (now - lastRectTime > 800) {
      scheduleRectRefresh();
    }
    return cachedRect;
  };

  const setPointerPos = (localX: number, localY: number, isDown = false) => {
    if (!isRunning || !engineCtx.mouse) return;
    engineCtx.mouse.lastX = engineCtx.mouse.x;
    engineCtx.mouse.lastY = engineCtx.mouse.y;
    engineCtx.mouse.x = localX;
    engineCtx.mouse.y = localY;
    engineCtx.mouse.isHover = true;
    engineCtx.mouse.isDown = isDown;
  };

  const clearPointer = () => {
    if (engineCtx.mouse) {
      engineCtx.mouse.isHover = false;
      engineCtx.mouse.isDown = false;
    }
  };

  /** 画布远大于唱片可视区：仅以黑胶半径 + 小光环判定 hover，避免离盘后仍受鼠标牵引 */
  const isPointerNearDisc = (mx: number, my: number) => {
    const cx = engineCtx.width / 2;
    const cy = engineCtx.height / 2;
    const r = Math.max(engineCtx.discRadius * 1.08 + 12, 48);
    return Math.hypot(mx - cx, my - cy) <= r;
  };

  // 🛡️ [零重排动态交互] 仅在引擎活跃播放时挂载全局视口交互，异步刷新 BoundingClientRect，彻底杜绝 mousemove 同步 Reflow
  const onGlobalPointerMove = (e: MouseEvent) => {
    if (!isRunning || !engineCtx.mouse) return;
    const rect = getCanvasRect();
    const scaleX = rect.width > 0 ? engineCtx.width / rect.width : 1;
    const scaleY = rect.height > 0 ? engineCtx.height / rect.height : 1;
    const mx = (e.clientX - rect.left) * scaleX;
    const my = (e.clientY - rect.top) * scaleY;

    if (isPointerNearDisc(mx, my)) {
      setPointerPos(mx, my, (e.buttons & 1) === 1);
    } else if (engineCtx.mouse.isHover) {
      clearPointer();
    }
  };

  const onGlobalPointerDown = (e: MouseEvent) => {
    if (!isRunning || !engineCtx.mouse) return;
    const rect = getCanvasRect();
    const scaleX = rect.width > 0 ? engineCtx.width / rect.width : 1;
    const scaleY = rect.height > 0 ? engineCtx.height / rect.height : 1;
    const mx = (e.clientX - rect.left) * scaleX;
    const my = (e.clientY - rect.top) * scaleY;
    if (isPointerNearDisc(mx, my)) {
      setPointerPos(mx, my, true);
    }
  };

  const onGlobalPointerUp = () => {
    if (engineCtx.mouse) engineCtx.mouse.isDown = false;
  };

  const onGlobalPointerLeave = () => {
    clearPointer();
  };

  let isListeningPointer = false;
  const attachPointerListeners = () => {
    if (isListeningPointer || typeof window === 'undefined') return;
    window.addEventListener('mousemove', onGlobalPointerMove, { passive: true });
    window.addEventListener('mousedown', onGlobalPointerDown, { passive: true });
    window.addEventListener('mouseup', onGlobalPointerUp, { passive: true });
    window.addEventListener('mouseleave', onGlobalPointerLeave, { passive: true });
    isListeningPointer = true;
  };

  const detachPointerListeners = () => {
    if (!isListeningPointer || typeof window === 'undefined') return;
    window.removeEventListener('mousemove', onGlobalPointerMove);
    window.removeEventListener('mousedown', onGlobalPointerDown);
    window.removeEventListener('mouseup', onGlobalPointerUp);
    window.removeEventListener('mouseleave', onGlobalPointerLeave);
    if (rectRefreshRaf !== null) {
      cancelAnimationFrame(rectRefreshRaf);
      rectRefreshRaf = null;
    }
    isListeningPointer = false;
    clearPointer();
  };

  const onVisibilityChange = () => {
    if (typeof document === 'undefined') return;
    if (document.hidden) {
      if (animationFrameId !== null) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
      }
    } else if (isRunning && animationFrameId === null) {
      tick();
    }
  };
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', onVisibilityChange);
  }

  function resize(rectWidth: number, rectHeight: number, sizeOffset: number) {
    let targetW = rectWidth + sizeOffset;
    let targetH = rectHeight + sizeOffset;

    if (isMobile && typeof window !== 'undefined') {
      const viewportMax = Math.max(window.innerWidth || 390, window.innerHeight || 800);
      const maxDim = rectWidth >= 120
        ? Math.min(viewportMax, 1080)
        : Math.min(Math.max(window.innerWidth || 390, 360), 540);
      if (targetW > maxDim) {
        const ratio = maxDim / targetW;
        targetW = maxDim;
        targetH = Math.round(targetH * ratio);
      }
    }

    engineCtx.width = targetW;
    engineCtx.height = targetH;
    engineCtx.cx = engineCtx.width / 2;
    engineCtx.cy = engineCtx.height / 2;
    engineCtx.discRadius = Math.max(2, rectWidth / 2);

    const effectiveDpr = (isMobile || targetW > 500) ? 1.0 : Math.min(window.devicePixelRatio || 1, 1.25);
    canvas.width = Math.round(engineCtx.width * effectiveDpr);
    canvas.height = Math.round(engineCtx.height * effectiveDpr);
    canvas.style.width = `${engineCtx.width}px`;
    canvas.style.height = `${engineCtx.height}px`;
    ctx!.setTransform(1, 0, 0, 1, 0, 0);
    ctx!.scale(effectiveDpr, effectiveDpr);
    scheduleRectRefresh();
  }

  let lastFrameTime = 0;

  function tick() {
    if (!isRunning || !ctx) return;
    if (typeof document !== 'undefined' && document.hidden) return;
    const now = performance.now();
    const frameInterval = engineCtx.width > 720 ? 1000 / 24 : 1000 / 30;
    if (now - lastFrameTime < frameInterval - 1.5) {
      animationFrameId = requestAnimationFrame(tick);
      return;
    }
    lastFrameTime = now;
    ctx.clearRect(0, 0, engineCtx.width, engineCtx.height);
    engineCtx.customFrameCount++;

    let audioEnergy = 0;
    if (typeof window !== 'undefined') {
      const getFreq = (window as any).__XM_GET_AUDIO_FREQUENCY__;
      if (typeof getFreq === 'function') {
        const freq = getFreq();
        if (freq && freq.length > 0) {
          let sum = 0;
          const bandCount = Math.min(16, freq.length);
          for (let b = 0; b < bandCount; b++) sum += freq[b];
          audioEnergy = sum / bandCount / 255.0;
        }
      }
    }

    const pulseFactor = audioEnergy > 0.02
      ? 1.0 + (audioEnergy * 1.05 + Math.sin(engineCtx.customFrameCount / 10) * 0.12) * engineCtx.beatIntensity
      : 1.0 + Math.sin(engineCtx.customFrameCount / 12) * 0.35 * engineCtx.beatIntensity;

    let activeType: ParticleEffectType = type;
    if (type === 'random') {
      const now = Date.now();
      if (now - lastSwitchTime > 8000) {
        currentActiveType = getNextDeckParticle();
        lastSwitchTime = now;
        engineCtx.particles = [];
        emitActiveType(currentActiveType);
      }
      activeType = currentActiveType;
    }

    if (activeType === 'none') {
      ctx.clearRect(0, 0, engineCtx.width, engineCtx.height);
      engineCtx.particles = [];
      if (isRunning) animationFrameId = requestAnimationFrame(tick);
      return;
    }

    dispatchParticleEffect(activeType, engineCtx, pulseFactor);
    if (isRunning) animationFrameId = requestAnimationFrame(tick);
  }

  function setType(newType: ParticleEffectType) {
    if (newType === type && newType !== 'random') return;
    type = newType;
    engineCtx.particles = [];
    currentActiveType = newType === 'random' ? getNextDeckParticle() : newType;
    lastSwitchTime = Date.now();
    emitActiveType(currentActiveType);
  }

  function start() {
    if (isRunning) return;
    isRunning = true; lastSwitchTime = Date.now(); attachPointerListeners(); tick();
  }
  function stop() {
    isRunning = false; detachPointerListeners();
    if (animationFrameId !== null) cancelAnimationFrame(animationFrameId);
    if (ctx) ctx.clearRect(0, 0, engineCtx.width, engineCtx.height);
    engineCtx.particles = [];
  }
  function destroy() {
    stop();
    if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', onVisibilityChange);
  }

  return {
    resize, setType, start, stop, destroy,
    setColor: (c: string) => { engineCtx.themeColor = c; },
    setColors: (c: string[]) => { engineCtx.colors = c; },
    setBeatIntensity: (i: number) => { engineCtx.beatIntensity = i; },
    setLyricText: (t: string) => { engineCtx.currentLyricText = t; },
  };
}
