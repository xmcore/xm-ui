/**
 * @file PaperDeformOverlay.tsx
 * @description 3D 纸张揉皱与裂纹撕纸全局通用特效组件 (沉淀于 @xmcore/ui 供各业务线按需唤起)
 * 严格执行 docs/standards/ 规范，单文件 ≤ 300 行
 */
import { Component, onCleanup, onSettled, createSignal } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { domToCanvas } from '@xmcore/utils';
import { PaperDeformEngine } from './engines/paperDeformEngine';

export interface PaperDeformOverlayProps {
  children?: JSX.Element;
  class?: string;
  style?: JSX.CSSProperties | string;
  active?: boolean;
  mode?: 'crumple' | 'tear';
  onSettled?: () => void;
}

export const PaperDeformOverlay: Component<PaperDeformOverlayProps> = (props) => {
  let rootRef: HTMLDivElement | undefined;
  let contentRef: HTMLDivElement | undefined;
  let canvasContainerRef: HTMLDivElement | undefined;
  let engine: PaperDeformEngine | null = null;
  const [isPlaying, setIsPlaying] = createSignal(false);

  const captureAndStart = async (mode: 'crumple' | 'tear', value = 0.95) => {
    if (!contentRef || !canvasContainerRef) return;
    if (!engine) {
      engine = new PaperDeformEngine(canvasContainerRef);
    }
    try {
      const canvas = await domToCanvas(contentRef, {
        backgroundColor: '#f9fafb',
        scale: Math.min(window.devicePixelRatio || 1, 1.5),
      });
      engine.updateTexture(canvas);
      setIsPlaying(true);
      engine.setOnRest(() => {
        setIsPlaying(false);
        props.onSettled?.();
      });
      if (mode === 'tear') {
        engine.triggerTear(value);
      } else {
        engine.triggerCrumple(value);
      }
    } catch (_) {
      setIsPlaying(false);
    }
  };

  onSettled(() => {
    if (props.active && props.mode) {
      void captureAndStart(props.mode);
    }
  });

  onCleanup(() => {
    engine?.destroy();
    engine = null;
  });

  return (
    <div
      ref={rootRef}
      class={`xm-paper-deform-root relative w-full h-full overflow-hidden ${props.class || ''}`}
      style={props.style}
    >
      <div
        ref={contentRef}
        class={`xm-paper-deform-content w-full h-full transition-opacity duration-150 ${
          isPlaying() ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      >
        {props.children}
      </div>

      <div
        ref={canvasContainerRef}
        class={`xm-paper-deform-canvas absolute inset-0 w-full h-full pointer-events-none transition-opacity duration-150 z-50 ${
          isPlaying() ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          'pointer-events': 'none',
          visibility: isPlaying() ? 'visible' : 'hidden',
        }}
      />
    </div>
  );
};

/** 全局命令式辅助调用：对任意 DOM 节点触发 3D 纸张揉皱 */
export async function triggerPaperCrumple(targetEl: HTMLElement, intensity = 0.95): Promise<void> {
  const container = document.createElement('div');
  container.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:99999;pointer-events:none;';
  document.body.appendChild(container);
  const engine = new PaperDeformEngine(container);
  try {
    const canvas = await domToCanvas(targetEl, { backgroundColor: '#f9fafb', scale: 1 });
    engine.updateTexture(canvas);
    await new Promise<void>((resolve) => {
      engine.setOnRest(() => {
        engine.destroy();
        container.remove();
        resolve();
      });
      engine.triggerCrumple(intensity);
      setTimeout(() => {
        engine.destroy();
        container.remove();
        resolve();
      }, 2500);
    });
  } catch (_) {
    engine.destroy();
    container.remove();
  }
}

/** 全局命令式辅助调用：对任意 DOM 节点触发 3D 撕纸效果 */
export async function triggerPaperTear(targetEl: HTMLElement, progress = 1.0): Promise<void> {
  const container = document.createElement('div');
  container.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:99999;pointer-events:none;';
  document.body.appendChild(container);
  const engine = new PaperDeformEngine(container);
  try {
    const canvas = await domToCanvas(targetEl, { backgroundColor: '#f9fafb', scale: 1 });
    engine.updateTexture(canvas);
    await new Promise<void>((resolve) => {
      engine.setOnRest(() => {
        engine.destroy();
        container.remove();
        resolve();
      });
      engine.triggerTear(progress);
      setTimeout(() => {
        engine.destroy();
        container.remove();
        resolve();
      }, 2500);
    });
  } catch (_) {
    engine.destroy();
    container.remove();
  }
}

export default PaperDeformOverlay;
