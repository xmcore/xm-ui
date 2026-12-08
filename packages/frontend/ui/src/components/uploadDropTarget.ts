import { onSettled, onCleanup } from '../utils/solidCompat';
import { scanFilesFromDataTransfer } from '../utils/uploadFileScanner';

export function resolveDropTargetElement(
  dropZoneRef?: HTMLElement,
  dropTargetProp?: boolean | string | HTMLElement | (() => HTMLElement | undefined | null)
): HTMLElement | undefined {
  if (typeof dropTargetProp === 'function') {
    const el = dropTargetProp();
    if (el) return el;
  } else if (dropTargetProp instanceof HTMLElement) {
    return dropTargetProp;
  } else if (typeof dropTargetProp === 'string' && dropTargetProp.trim()) {
    if (dropTargetProp === 'modal' || dropTargetProp === 'dialog') {
      return (dropZoneRef?.closest('[role="dialog"], .xm-dialog-card, .dialog-content') as HTMLElement) || undefined;
    }
    return (dropZoneRef?.closest(dropTargetProp) as HTMLElement) || (document.querySelector(dropTargetProp) as HTMLElement) || undefined;
  } else if (dropTargetProp === true) {
    return (dropZoneRef?.closest('[role="dialog"], .xm-dialog-card, .dialog-content') as HTMLElement) || undefined;
  }
  return dropZoneRef;
}

export interface SetupExternalDropTargetOptions {
  getTarget: () => HTMLElement | undefined;
  dropZoneRef: () => HTMLElement | undefined;
  disabled: () => boolean;
  onDragStateChange: (dragging: boolean) => void;
  onDropFiles: (files: File[]) => Promise<void>;
  onDropAction?: () => void;
  onError?: (err: Error) => void;
}

export function setupExternalDropTarget(options: SetupExternalDropTargetOptions): void {
  onSettled(() => {
    const target = options.getTarget();
    const zone = options.dropZoneRef();
    if (!target || target === zone) return;

    let dragCounter = 0;
    const onEnter = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
      if (options.disabled()) return;
      dragCounter++;
      options.onDragStateChange(true);
    };

    const onOver = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
      if (options.disabled()) return;
      options.onDragStateChange(true);
    };

    const onLeave = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      dragCounter--;
      if (dragCounter <= 0) {
        dragCounter = 0;
        options.onDragStateChange(false);
      }
    };

    const onDrop = async (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      dragCounter = 0;
      options.onDragStateChange(false);
      if (options.disabled()) return;
      options.onDropAction?.();
      try {
        const files = await scanFilesFromDataTransfer(e.dataTransfer?.items, e.dataTransfer?.files);
        if (files.length > 0) {
          await options.onDropFiles(files);
        }
      } catch (err: any) {
        options.onError?.(err);
      }
    };

    target.addEventListener('dragenter', onEnter);
    target.addEventListener('dragover', onOver);
    target.addEventListener('dragleave', onLeave);
    target.addEventListener('drop', onDrop);

    onCleanup(() => {
      target.removeEventListener('dragenter', onEnter);
      target.removeEventListener('dragover', onOver);
      target.removeEventListener('dragleave', onLeave);
      target.removeEventListener('drop', onDrop);
    });
  });
}
