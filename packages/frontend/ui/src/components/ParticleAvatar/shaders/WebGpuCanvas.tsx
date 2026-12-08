/**
 * WebGpuCanvas.tsx — 次世代 WebGPU / WebGL2 高性能硬件着色器画布
 */
import { onSettled, onCleanup, createEffect, createSignal, Show, createTrackedEffect } from 'solid-js';
import type { AvatarConfig } from '../types';
import type { IShaderRenderer } from './types';
import { createShaderRenderer } from './shaderManager';
import { parseHexColor } from './commonGlsl';
import { getAudioMetrics } from './audioDriver';
import { ForcefieldDriver } from './forcefieldDriver';
import { initParticles, renderFrame, type Particle, type MouseState, type RippleEffect } from '../renderers';

export interface WebGpuCanvasProps {
  config: AvatarConfig;
  size?: number;
  class?: string;
  onClick?: () => void;
  interactive?: boolean;
}

export function WebGpuCanvas(props: WebGpuCanvasProps) {
  let canvasRef!: HTMLCanvasElement;
  let overlayCanvasRef!: HTMLCanvasElement;
  let renderer: IShaderRenderer | null = null;
  let animationId = 0;
  let particles: Particle[] = [];
  const ripples: RippleEffect[] = [];

  const mouse: MouseState = {
    x: 0,
    y: 0,
    active: false,
    down: false,
    lastX: 0,
    lastY: 0,
    speed: 0,
  };

  const [backend, setBackend] = createSignal<'webgpu' | 'webgl2' | 'webgl' | 'none'>('webgpu');
  const forcefield = new ForcefieldDriver();

  const size = () => props.size || 160;

  const setupParticles = () => {
    const s = size();
    particles = initParticles(props.config, s, s);
  };

  const initPipeline = async () => {
    if (!canvasRef) return;
    const s = size();
    const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
    canvasRef.width = s * dpr;
    canvasRef.height = s * dpr;

    if (overlayCanvasRef) {
      overlayCanvasRef.width = s * dpr;
      overlayCanvasRef.height = s * dpr;
      const ctx = overlayCanvasRef.getContext('2d');
      if (ctx) ctx.scale(dpr, dpr);
    }

    if (renderer) {
      renderer.dispose();
      renderer = null;
    }

    const preset = props.config.shaderPreset || 'liquid_chrome';
    const engine = props.config.shaderEngine || 'auto';
    const res = await createShaderRenderer(canvasRef, preset, engine);
    renderer = res.renderer;
    setBackend(res.backend);
  };

  const loop = (time: number) => {
    const s = size();
    const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;

    // 1. 渲染底层 WebGPU / WebGL 硬件着色器
    if (renderer && canvasRef) {
      const primary = parseHexColor(props.config.primaryColor || '#1296DB');
      const secondary = parseHexColor(props.config.secondaryColor || '#8b5cf6');

      // 🎵 Phase 2: 获取真实音频/仿生心跳节律指标
      const audioMetrics = getAudioMetrics(
        time * 0.001,
        props.config.beatSensitivity ?? 1.0,
        props.config.audioReactive !== false
      );

      // 🌊 Phase 2: 获取真实物理手势触控场与冲击波状态
      const ffState = forcefield.update(0.016);

      renderer.render({
        time: time * 0.001,
        resolution: [s * dpr, s * dpr],
        mouse: [ffState.mouse[0], ffState.mouse[1], ffState.mouse[2]],
        velocity: ffState.velocity,
        shockwave: ffState.shockwave,
        audio: audioMetrics,
        primaryColor: primary,
        secondaryColor: secondary,
        speed: props.config.speed ?? 1.0,
        intensity: props.config.shaderIntensity ?? (props.config.glowIntensity ? props.config.glowIntensity / 10 : 1.0),
        distortion: props.config.shaderDistortion ?? 1.0,
        tilt: props.config.tiltAngle ?? 0,
      });
    }

    // 2. 🌟 混合全息渲染：在顶层 Canvas 叠加渲染活跃 2D 粒子系统与动力学方程
    if (overlayCanvasRef) {
      const ctx = overlayCanvasRef.getContext('2d');
      if (ctx) {
        renderFrame(ctx, particles, props.config, s, s, mouse, ripples, time);
      }
    }

    animationId = requestAnimationFrame(loop);
  };

  onSettled(() => {
    setupParticles();
    initPipeline().then(() => {
      animationId = requestAnimationFrame(loop);
    });
  });

  createTrackedEffect(() => {
    const preset = props.config.shaderPreset || 'liquid_chrome';
    if (renderer) {
      renderer.updatePreset(preset);
    }
  });

  createTrackedEffect(() => {
    void [
      props.config.particleCount,
      props.config.particleShape,
      props.config.particleSize,
      props.config.motionPattern,
      props.config.seed,
      props.config.theme,
      props.config.glowIntensity,
      props.config.primaryColor,
      props.config.secondaryColor,
      props.config.totemStyle,
      props.config.tiltAngle,
      props.config.speed,
      props.config.shaderIntensity,
      props.config.shaderDistortion,
      props.config.audioReactive,
      props.config.beatSensitivity,
    ];
    setupParticles();
  });

  onCleanup(() => {
    cancelAnimationFrame(animationId);
    if (renderer) {
      renderer.dispose();
      renderer = null;
    }
  });

  const handlePointerMove = (e: PointerEvent) => {
    if (props.interactive === false || !canvasRef) return;
    const rect = canvasRef.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const dx = x - mouse.lastX;
    const dy = y - mouse.lastY;
    mouse.speed = Math.sqrt(dx * dx + dy * dy);
    mouse.x = x;
    mouse.y = y;
    mouse.lastX = x;
    mouse.lastY = y;
    mouse.active = true;
    forcefield.onPointerMove(e.clientX, e.clientY, rect);
  };

  const handlePointerLeave = () => {
    mouse.active = false;
    mouse.down = false;
    forcefield.onPointerLeave();
  };

  const handlePointerDown = (e: PointerEvent) => {
    if (props.interactive === false || !canvasRef) return;
    const rect = canvasRef.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    mouse.down = true;
    mouse.x = x;
    mouse.y = y;
    mouse.active = true;
    forcefield.onPointerDown(e.clientX, e.clientY, rect);

    const s = size();
    ripples.push({
      x,
      y,
      radius: 6,
      maxRadius: s * 0.48,
      alpha: 0.85,
      color: props.config.primaryColor || '#1296DB',
    });
  };

  const handlePointerUp = () => {
    mouse.down = false;
    forcefield.onPointerUp();
  };

  return (
    <div
      class={`relative inline-flex items-center justify-center select-none ${props.class || ''}`}
      style={{
        width: `${size()}px`,
        height: `${size()}px`,
        'aspect-ratio': '1 / 1',
        'border-radius': '50%',
      }}
      onClick={() => props.onClick?.()}
    >
      <canvas
        ref={canvasRef}
        class="w-full h-full rounded-full transition-transform duration-200"
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
      />
      {/* 叠加上层活跃粒子流与图腾印记层 */}
      <canvas
        ref={overlayCanvasRef}
        class="absolute inset-0 w-full h-full rounded-full pointer-events-none"
      />
    </div>
  );
}
