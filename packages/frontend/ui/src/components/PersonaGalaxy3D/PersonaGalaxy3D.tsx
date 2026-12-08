/**
 * @file PersonaGalaxy3D.tsx
 * @description 朋友圈社交 3D 动态画像星云组件 (SolidJS 2.0 原生构建)
 * 遵循单文件 ≤ 300 行死锁红线规范。
 */

import { type Component, onCleanup, createEffect, Show, createTrackedEffect } from 'solid-js';
import { onSettled } from '../../utils/solidCompat';
import { IconButton } from '../IconButton';
import type { PersonaGalaxy3DProps } from './types';
import { Galaxy3DEngine } from './engine';

export const PersonaGalaxy3D: Component<PersonaGalaxy3DProps> = (props) => {
  let canvasRef!: HTMLCanvasElement;
  let containerRef!: HTMLDivElement;
  let engine: Galaxy3DEngine | null = null;

  onSettled(() => {
    engine = new Galaxy3DEngine(canvasRef);
    engine.isDark = Boolean(props.dark);
    engine.setData(props.data);
    if (props.selectedKey) {
      engine.selectedKey = props.selectedKey;
    }
    props.onResetRef?.(() => engine?.resetView());
    engine.start();

    // 自适应尺寸监听
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        if (width > 0 && height > 0) {
          canvasRef.width = width * window.devicePixelRatio;
          canvasRef.height = height * window.devicePixelRatio;
          canvasRef.style.width = `${width}px`;
          canvasRef.style.height = `${height}px`;
          const ctx = canvasRef.getContext('2d');
          if (ctx) {
            ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
          }
        }
      }
    });

    resizeObserver.observe(containerRef);

    onCleanup(() => {
      resizeObserver.disconnect();
      engine?.stop();
    });
  });

  createTrackedEffect(() => {
    if (engine) {
      engine.setData(props.data);
      engine.isDark = Boolean(props.dark);
    }
  });

  createTrackedEffect(() => {
    if (engine && props.selectedKey !== undefined) {
      engine.selectedKey = props.selectedKey;
    }
  });

  const handleMouseDown = (e: MouseEvent) => engine?.handleMouseDown(e);
  const handleMouseMove = (e: MouseEvent) => {
    if (!engine || !canvasRef) return;
    const rect = canvasRef.getBoundingClientRect();
    engine.handleMouseMove(e, rect);
  };
  const handleMouseUp = () => engine?.handleMouseUp();
  const handleWheel = (e: WheelEvent) => engine?.handleWheel(e);
  const handleClick = (e: MouseEvent) => {
    if (!engine || !canvasRef) return;
    const rect = canvasRef.getBoundingClientRect();
    const hit = engine.handleClick(e, rect);
    if (hit) {
      props.onSelectDimension?.(hit);
    }
  };
  const handleDblClick = () => engine?.resetView();

  return (
    <div
      ref={containerRef}
      class={`relative w-full h-full min-h-[360px] overflow-hidden rounded-3xl select-none transition-all duration-300 ${
        props.dark
          ? 'bg-[#0b0f19] text-white shadow-xl'
          : 'bg-gradient-to-b from-[#f8fafc] via-[#f1f5f9] to-[#e2e8f0] text-slate-800 border border-[rgba(226,232,240,0.9)] shadow-sm'
      } ${props.class || ''}`}
    >
      <canvas
        ref={canvasRef}
        class="w-full h-full block"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleWheel}
        onClick={handleClick}
        onDblClick={handleDblClick}
      />

      {/* 右上角聚合快捷控制器 (支持外部动作插槽注入或默认视角复位图标) */}
      <div class={`absolute top-3.5 right-4 z-10 flex items-center gap-1 backdrop-blur-md p-1 rounded-2xl border shadow-xs ${
        props.dark
          ? 'bg-[rgba(15,23,42,0.75)] border-[rgba(255,255,255,0.15)] text-gray-200'
          : 'bg-[rgba(255,255,255,0.85)] border-[rgba(226,232,240,0.8)] text-slate-700'
      }`}>
        <Show
          when={props.actions}
          fallback={
            <IconButton
              icon="i-carbon-reset"
              size="sm"
              variant="glass"
              shape="square"
              class="!rounded-xl hover:text-brand"
              onClick={() => engine?.resetView()}
              tooltip="视角复位：重置 3D 镜头角度与缩放"
              tooltipPlacement="bottom"
            />
          }
        >
          {props.actions}
        </Show>
      </div>
    </div>
  );
};
