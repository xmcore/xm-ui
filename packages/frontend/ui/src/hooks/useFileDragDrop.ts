/**
 * useFileDragDrop — 全生态通用文件与目录拖拽吸附 Hook
 * 深度集成 Tauri v2 原生 onDragDropEvent 事件与 Web DOM 拖拽降级
 * 沉淀至 @xmcore/ui 赋能全生态产品 (代码/文本编辑器、视频转码、解压缩、文档等)
 * 遵循单文件 ≤ 300 行死锁规范与零 Emoji 铁律
 */
import { createSignal } from 'solid-js';
import { onSettled } from '../utils/solidCompat';
import { isTauri } from '@xmcore/utils';

export interface UseFileDragDropOptions {
  onFilesDropped?: (paths: string[]) => void;
  onWebFilesDropped?: (files: File[]) => void;
  onDragOverPosition?: (pos: { clientX: number; clientY: number }) => void;
  onDragLeave?: () => void;
  disabled?: () => boolean | boolean;
  fullscreen?: boolean;
  targetRef?: () => HTMLElement | undefined;
}

export function useFileDragDrop(options: UseFileDragDropOptions) {
  const [isDragging, setIsDragging] = createSignal(false);

  const isDisabled = () => {
    if (typeof options.disabled === 'function') return options.disabled();
    return Boolean(options.disabled);
  };

  onSettled(() => {
    const cleanups: (() => void)[] = [];

    // 默认阻止全局拖放打开页面行为
    const preventDefault = (e: DragEvent) => e.preventDefault();
    window.addEventListener('dragover', preventDefault);
    window.addEventListener('drop', preventDefault);
    cleanups.push(() => {
      window.removeEventListener('dragover', preventDefault);
      window.removeEventListener('drop', preventDefault);
    });

    const isInsideTarget = (pos?: { x: number; y: number }) => {
      if (options.fullscreen) return true;
      const el = options.targetRef?.();
      if (!el) return true;
      if (!pos) return true;
      const rect = el.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      const clientX = pos.x / dpr;
      const clientY = pos.y / dpr;
      const inLogical =
        clientX >= rect.left &&
        clientX <= rect.right &&
        clientY >= rect.top &&
        clientY <= rect.bottom;
      const inPhysical =
        pos.x >= rect.left &&
        pos.x <= rect.right &&
        pos.y >= rect.top &&
        pos.y <= rect.bottom;
      return inLogical || inPhysical;
    };

    let tauriOwned = false;

    // Web DOM 拖放降级方案
    const setupWeb = () => {
      if (tauriOwned) return;

      const handleDragOver = (e: DragEvent) => {
        if (isDisabled()) return;
        e.preventDefault();
        setIsDragging(true);
        options.onDragOverPosition?.({ clientX: e.clientX, clientY: e.clientY });
      };

      const handleDragLeave = (e: DragEvent) => {
        if (!e.relatedTarget || (e.clientX <= 0 && e.clientY <= 0)) {
          setIsDragging(false);
          options.onDragLeave?.();
        }
      };

      const handleDrop = (e: DragEvent) => {
        if (isDisabled()) return;
        e.preventDefault();
        setIsDragging(false);
        options.onDragLeave?.();

        const files = e.dataTransfer?.files;
        if (!files || files.length === 0) return;

        const fileList = Array.from(files);
        const paths: string[] = [];

        for (const f of fileList) {
          const p = (f as any).path || (f as any).webkitRelativePath;
          if (typeof p === 'string' && p.length > 0) {
            paths.push(p);
          }
        }

        // Web 浏览器环境兜底：若未提取到原生物理路径，则为每个文件注册 Blob URL 并挂载 path
        if (paths.length === 0) {
          for (const f of fileList) {
            try {
              const url = URL.createObjectURL(f);
              (f as any).path = url;
              paths.push(url);
            } catch {
              paths.push(f.name);
            }
          }
        }

        if (paths.length > 0 && options.onFilesDropped) {
          options.onFilesDropped(paths);
        }
        if (options.onWebFilesDropped) {
          options.onWebFilesDropped(fileList);
        }
      };

      const targetEl = options.fullscreen ? window : options.targetRef?.() || window;
      targetEl.addEventListener('dragover', handleDragOver as EventListener);
      targetEl.addEventListener('dragleave', handleDragLeave as EventListener);
      targetEl.addEventListener('drop', handleDrop as EventListener);

      cleanups.push(() => {
        targetEl.removeEventListener('dragover', handleDragOver as EventListener);
        targetEl.removeEventListener('dragleave', handleDragLeave as EventListener);
        targetEl.removeEventListener('drop', handleDrop as EventListener);
      });
    };

    // Tauri 原生拖放方案
    if (isTauri()) {
      import('@tauri-apps/api/webview')
        .then(async (mod) => {
          let getTarget = mod?.getCurrentWebview;
          if (typeof getTarget !== 'function') {
            const winMod = await import('@tauri-apps/api/window').catch(() => null);
            getTarget = winMod?.getCurrentWindow;
          }
          if (typeof getTarget !== 'function') {
            setupWeb();
            return;
          }

          try {
            const unlisten = await getTarget().onDragDropEvent((event: any) => {
              if (isDisabled()) return;
              const payload = event?.payload;
              if (!payload) return;

              if (payload.type === 'enter' || payload.type === 'over') {
                if (isInsideTarget(payload.position)) {
                  setIsDragging(true);
                  if (payload.position) {
                    const dpr = window.devicePixelRatio || 1;
                    options.onDragOverPosition?.({
                      clientX: payload.position.x / dpr,
                      clientY: payload.position.y / dpr,
                    });
                  }
                } else {
                  setIsDragging(false);
                  options.onDragLeave?.();
                }
              } else if (payload.type === 'leave') {
                setIsDragging(false);
                options.onDragLeave?.();
              } else if (payload.type === 'drop') {
                const inside = isInsideTarget(payload.position);
                setIsDragging(false);
                options.onDragLeave?.();
                if (inside) {
                  const paths: string[] = payload.paths || [];
                  if (paths.length > 0 && options.onFilesDropped) {
                    options.onFilesDropped(paths);
                  }
                }
              }
            });

            tauriOwned = true;
            cleanups.push(unlisten);
          } catch (e) {
            console.warn('[useFileDragDrop] 原生拖放监听失败，回退 Web 模式:', e);
            setupWeb();
          }
        })
        .catch(() => setupWeb());
    } else {
      setupWeb();
    }

    return () => {
      cleanups.forEach((fn) => fn());
    };
  });

  return {
    isDragging,
  };
}
