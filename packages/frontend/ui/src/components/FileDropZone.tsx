import { Component, createSignal, Show } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { onSettled } from '../utils/solidCompat';
import { isTauri } from '@xmcore/utils';

export interface FileDropZoneProps {
  children?: JSX.Element;
  class?: string;
  disabled?: boolean;
  fullscreen?: boolean;
  compact?: boolean;
  accept?: string[];
  tipText?: string;
  subTipText?: string;
  loading?: boolean;
  loadingText?: string;
  onDropFiles?: (files: File[]) => void;
  onDropPaths?: (paths: string[]) => void;
}

/**
 * FileDropZone — 全生态通用文件拖拽吸附与多源加载 UI 零件
 * 遵循星码行空零 Emoji、纯浅色现代科技风与单文件严格 ≤ 300 行规范
 * 深度集成 Tauri v2 原生 onDragDropEvent 与浏览器 DOM 降级
 * 增强支持 loading 状态原位吸附展示，为全生态产品提供拖入即时反馈
 */
export const FileDropZone: Component<FileDropZoneProps> = (props) => {
  const [isDragOver, setIsDragOver] = createSignal(false);
  const [internalDropping, setInternalDropping] = createSignal(false);
  let containerRef: HTMLDivElement | undefined;
  let dragCounter = 0;

  const isLoading = () => Boolean(props.loading || internalDropping());

  const handleDragEnter = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (props.disabled) return;
    dragCounter += 1;
    setIsDragOver(true);
  };

  const handleDragOver = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (props.disabled) return;
    if (e.dataTransfer) {
      e.dataTransfer.dropEffect = 'copy';
    }
    if (!isDragOver()) {
      setIsDragOver(true);
    }
  };

  const handleDragLeave = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (props.disabled) return;
    dragCounter -= 1;
    if (dragCounter <= 0 || !containerRef?.contains(e.relatedTarget as Node)) {
      dragCounter = 0;
      setIsDragOver(false);
    }
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter = 0;
    setIsDragOver(false);
    if (props.disabled) return;

    const files = e.dataTransfer?.files;
    if (!files || files.length === 0) return;

    // 释放瞬间立即启动瞬时 Loading 反馈，杜绝状态空白
    setInternalDropping(true);
    setTimeout(() => setInternalDropping(false), 3000);

    const fileList: File[] = Array.from(files);
    const paths: string[] = [];

    for (const f of fileList) {
      const p = (f as any).path || (f as any).webkitRelativePath;
      if (typeof p === 'string' && p.length > 0) {
        paths.push(p);
      }
    }

    // 优先调用 onDropPaths，其次降级调用 onDropFiles，避免重复触发两次
    if (paths.length > 0 && props.onDropPaths) {
      props.onDropPaths(paths);
    } else if (props.onDropFiles) {
      props.onDropFiles(fileList);
    }
  };

  onSettled(() => {
    const cleanups: (() => void)[] = [];

    const preventDefault = (e: DragEvent) => e.preventDefault();
    window.addEventListener('dragover', preventDefault);
    window.addEventListener('drop', preventDefault);
    cleanups.push(() => {
      window.removeEventListener('dragover', preventDefault);
      window.removeEventListener('drop', preventDefault);
    });

    // 1. 深度适配 Tauri 原生事件
    if (isTauri()) {
      import('@tauri-apps/api/webview')
        .then(async (mod) => {
          let getTarget = mod?.getCurrentWebview;
          if (typeof getTarget !== 'function') {
            const winMod = await import('@tauri-apps/api/window').catch(() => null);
            getTarget = winMod?.getCurrentWindow;
          }
          if (typeof getTarget !== 'function') return;

          const isInside = (pos?: { x: number; y: number }) => {
            if (props.fullscreen) return true;
            if (!containerRef) return false;
            if (!pos) return false;
            const rect = containerRef.getBoundingClientRect();
            const dpr = window.devicePixelRatio || 1;
            const clientX = pos.x / dpr;
            const clientY = pos.y / dpr;
            const inLogical = clientX >= rect.left && clientX <= rect.right && clientY >= rect.top && clientY <= rect.bottom;
            const inPhysical = pos.x >= rect.left && pos.x <= rect.right && pos.y >= rect.top && pos.y <= rect.bottom;
            return inLogical || inPhysical;
          };

          try {
            const unlisten = await getTarget().onDragDropEvent((event: any) => {
              if (props.disabled) return;
              const payload = event?.payload;
              if (!payload) return;

              if (payload.type === 'enter' || payload.type === 'over') {
                if (isInside(payload.position)) {
                  setIsDragOver(true);
                } else {
                  setIsDragOver(false);
                }
              } else if (payload.type === 'leave') {
                setIsDragOver(false);
              } else if (payload.type === 'drop') {
                const inside = isInside(payload.position);
                setIsDragOver(false);
                if (inside) {
                  setInternalDropping(true);
                  setTimeout(() => setInternalDropping(false), 2000);
                  const paths: string[] = payload.paths || [];
                  if (paths.length > 0 && props.onDropPaths) {
                    props.onDropPaths(paths);
                  }
                }
              }
            });
            cleanups.push(unlisten);
          } catch (e) {
            console.warn('[FileDropZone] 原生拖拽监听异常，继续使用 DOM 降级:', e);
          }
        })
        .catch(() => {});
    }

    // 2. DOM 全局拖拽事件（全屏或非 Tauri 场景）
    if (props.fullscreen) {
      window.addEventListener('dragenter', handleDragEnter);
      window.addEventListener('dragover', handleDragOver);
      window.addEventListener('dragleave', handleDragLeave);
      window.addEventListener('drop', handleDrop);

      cleanups.push(() => {
        window.removeEventListener('dragenter', handleDragEnter);
        window.removeEventListener('dragover', handleDragOver);
        window.removeEventListener('dragleave', handleDragLeave);
        window.removeEventListener('drop', handleDrop);
      });
    }

    return () => {
      cleanups.forEach((fn) => fn());
    };
  });

  return (
    <div
      ref={containerRef}
      class={['relative h-full w-full', props.class || ''].join(' ')}
      onDragEnter={props.fullscreen ? undefined : handleDragEnter}
      onDragOver={props.fullscreen ? undefined : handleDragOver}
      onDragLeave={props.fullscreen ? undefined : handleDragLeave}
      onDrop={props.fullscreen ? undefined : handleDrop}
    >
      {props.children}

      {/* 1. 拖拽悬停吸附浮层 */}
      <Show when={isDragOver() && !isLoading()}>
        <Show
          when={!props.compact}
          fallback={
            <div class="absolute inset-0 z-50 flex items-center justify-center pointer-events-none select-none transition-all duration-150 bg-[rgba(var(--brand-rgb,7,193,96),0.12)] border-2 border-dashed border-[var(--brand,#07c160)] rounded-lg px-2 m-0.5 backdrop-blur-xs">
              <div class="flex items-center gap-1.5 text-xs font-bold text-[var(--brand,#07c160)] animate-pulse">
                <span class="i-carbon-cloud-upload text-base shrink-0 animate-bounce" />
                <span class="truncate">{props.tipText || '释放立即绑定文件'}</span>
              </div>
            </div>
          }
        >
          <div class="absolute inset-0 z-50 flex flex-col items-center justify-center pointer-events-none select-none transition-all duration-200 bg-[rgba(var(--brand-rgb,7,193,96),0.08)] backdrop-blur-xs border-2 border-dashed border-[var(--brand,#07c160)] rounded-xl m-2">
            <div class="flex flex-col items-center gap-3 p-6 text-center max-w-sm">
              <div class="w-14 h-14 rounded-2xl bg-white shadow-md border border-[rgba(var(--brand-rgb,7,193,96),0.2)] flex items-center justify-center text-[var(--brand,#07c160)] animate-bounce">
                <span class="i-carbon-cloud-upload text-3xl" />
              </div>
              <div class="flex flex-col gap-1">
                <div class="text-sm font-bold text-gray-800 tracking-tight">
                  {props.tipText || '释放文件以快速载入工作区'}
                </div>
                <div class="text-xs text-gray-500 leading-relaxed">
                  {props.subTipText || '支持代码、音视频、表格与全格式文档'}
                </div>
              </div>
            </div>
          </div>
        </Show>
      </Show>

      {/* 2. 释放后即时 Loading 处理中浮层 */}
      <Show when={isLoading()}>
        <Show
          when={!props.compact}
          fallback={
            <div class="absolute inset-0 z-50 flex items-center justify-center pointer-events-none select-none transition-all duration-150 bg-[rgba(var(--brand-rgb,7,193,96),0.08)] border-2 border-dashed border-[var(--brand,#07c160)] rounded-lg px-2 m-0.5 backdrop-blur-xs">
              <div class="flex items-center gap-1.5 text-xs font-semibold text-[var(--brand,#07c160)]">
                <span class="i-carbon-renew text-sm shrink-0 animate-spin" />
                <span class="truncate">{props.loadingText || '正在读取并处理文件...'}</span>
              </div>
            </div>
          }
        >
          <div class="absolute inset-0 z-50 flex flex-col items-center justify-center pointer-events-none select-none transition-all duration-200 bg-[rgba(255,255,255,0.92)] backdrop-blur-xs border-2 border-dashed border-[var(--brand,#07c160)] rounded-xl m-2">
            <div class="flex flex-col items-center gap-2 p-6 text-center max-w-sm">
              <div class="w-12 h-12 rounded-2xl bg-[var(--brand-10,rgba(7,193,96,0.1))] text-[var(--brand,#07c160)] flex items-center justify-center">
                <span class="i-carbon-renew text-2xl animate-spin" />
              </div>
              <div class="text-sm font-bold text-gray-800 tracking-tight">
                {props.loadingText || '正在解析并上传文件...'}
              </div>
            </div>
          </div>
        </Show>
      </Show>
    </div>
  );
};
