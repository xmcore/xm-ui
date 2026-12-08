/**
 * ImageAnnotationEditor.tsx — 全生态通用独立图片高保真标注与批注编辑器
 * 支持红圈、矩形、箭头、自由画笔、文字、马赛克及撤销重做。
 * 遵循 docs/guides/page-modular.md 单文件 ≤ 300 行规范。
 */

import { Component, createSignal, createEffect, createTrackedEffect } from 'solid-js';
import type { AnnotationToolType, AnnotationItem, ImageAnnotationEditorProps } from './types';
import { drawAnnotationItem, applyMosaicBlock } from './helpers';
import { AnnotationToolbar } from './AnnotationToolbar';
import { toast } from '../Toast';

export const ImageAnnotationEditor: Component<ImageAnnotationEditorProps> = (props) => {
  let containerRef: HTMLDivElement | undefined;
  let baseCanvasRef: HTMLCanvasElement | undefined;
  let overlayCanvasRef: HTMLCanvasElement | undefined;

  const [currentTool, setCurrentTool] = createSignal<AnnotationToolType>('rect');
  const [currentColor, setCurrentColor] = createSignal<string>('#EF4444');
  const [currentWidth, setCurrentWidth] = createSignal<number>(4);
  const [items, setItems] = createSignal<AnnotationItem[]>([]);
  const [undoStack, setUndoStack] = createSignal<AnnotationItem[][]>([]);
  const [redoStack, setRedoStack] = createSignal<AnnotationItem[][]>([]);
  const [saving, setSaving] = createSignal<boolean>(false);

  let isDrawing = false;
  let startX = 0;
  let startY = 0;
  let currentItem: AnnotationItem | null = null;

  const redrawOverlay = () => {
    if (!overlayCanvasRef) return;
    const ctx = overlayCanvasRef.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, overlayCanvasRef.width, overlayCanvasRef.height);

    for (const it of items()) {
      drawAnnotationItem(ctx, it);
    }
    if (currentItem) {
      drawAnnotationItem(ctx, currentItem);
    }
  };

  createTrackedEffect(() => {
    const src = props.src;
    if (!src) return;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = src;
    img.onload = () => {
      imgElement = img;
      if (!baseCanvasRef || !overlayCanvasRef) return;
      const w = img.naturalWidth || 800;
      const h = img.naturalHeight || 600;

      baseCanvasRef.width = w;
      baseCanvasRef.height = h;
      overlayCanvasRef.width = w;
      overlayCanvasRef.height = h;

      const baseCtx = baseCanvasRef.getContext('2d');
      if (baseCtx) {
        baseCtx.clearRect(0, 0, w, h);
        baseCtx.drawImage(img, 0, 0, w, h);
      }
      setItems([]);
      setUndoStack([]);
      setRedoStack([]);
      redrawOverlay();
    };
  });

  const getCanvasCoords = (e: MouseEvent) => {
    if (!overlayCanvasRef) return { x: 0, y: 0 };
    const rect = overlayCanvasRef.getBoundingClientRect();
    const scaleX = overlayCanvasRef.width / rect.width;
    const scaleY = overlayCanvasRef.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const onMouseDown = (e: MouseEvent) => {
    if (props.readonly) return;
    isDrawing = true;
    const { x, y } = getCanvasCoords(e);
    startX = x;
    startY = y;

    const tool = currentTool();
    if (tool === 'text') {
      const text = window.prompt('请输入标注文字:');
      if (text) {
        pushHistory();
        const newItem: AnnotationItem = {
          id: String(Date.now()),
          type: 'text',
          color: currentColor(),
          lineWidth: currentWidth(),
          rect: { x, y, w: 0, h: 0 },
          text,
        };
        setItems((prev) => [...prev, newItem]);
        redrawOverlay();
      }
      isDrawing = false;
      return;
    }

    if (tool === 'pen') {
      currentItem = {
        id: String(Date.now()),
        type: 'pen',
        color: currentColor(),
        lineWidth: currentWidth(),
        points: [{ x, y }],
      };
    } else {
      currentItem = {
        id: String(Date.now()),
        type: tool,
        color: currentColor(),
        lineWidth: currentWidth(),
        rect: { x, y, w: 0, h: 0 },
      };
    }
  };

  const onMouseMove = (e: MouseEvent) => {
    if (!isDrawing || !currentItem) return;
    const { x, y } = getCanvasCoords(e);

    if (currentItem.type === 'pen' && currentItem.points) {
      currentItem.points.push({ x, y });
    } else if (currentItem.rect) {
      currentItem.rect.w = x - startX;
      currentItem.rect.h = y - startY;
    }
    redrawOverlay();
  };

  const onMouseUp = () => {
    if (!isDrawing || !currentItem) return;
    isDrawing = false;

    if (currentItem.type === 'mosaic' && currentItem.rect && baseCanvasRef) {
      const baseCtx = baseCanvasRef.getContext('2d');
      if (baseCtx) {
        pushHistory();
        applyMosaicBlock(
          baseCtx,
          Math.min(startX, startX + currentItem.rect.w),
          Math.min(startY, startY + currentItem.rect.h),
          Math.abs(currentItem.rect.w),
          Math.abs(currentItem.rect.h)
        );
      }
      currentItem = null;
      redrawOverlay();
      return;
    }

    pushHistory();
    setItems((prev) => [...prev, currentItem!]);
    currentItem = null;
    redrawOverlay();
  };

  const pushHistory = () => {
    setUndoStack((prev) => [...prev, [...items()]]);
    setRedoStack([]);
  };

  const handleUndo = () => {
    const stack = undoStack();
    if (stack.length === 0) return;
    const last = stack[stack.length - 1];
    setUndoStack(stack.slice(0, -1));
    setRedoStack((r) => [...r, [...items()]]);
    setItems(last);
    redrawOverlay();
  };

  const handleRedo = () => {
    const stack = redoStack();
    if (stack.length === 0) return;
    const next = stack[stack.length - 1];
    setRedoStack(stack.slice(0, -1));
    setUndoStack((u) => [...u, [...items()]]);
    setItems(next);
    redrawOverlay();
  };

  const handleClear = () => {
    pushHistory();
    setItems([]);
    redrawOverlay();
  };

  const handleSave = async () => {
    if (!baseCanvasRef || !overlayCanvasRef || !props.onSave) return;
    setSaving(true);
    try {
      const exportCanvas = document.createElement('canvas');
      exportCanvas.width = baseCanvasRef.width;
      exportCanvas.height = baseCanvasRef.height;
      const ctx = exportCanvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(baseCanvasRef, 0, 0);
        ctx.drawImage(overlayCanvasRef, 0, 0);
        const dataUrl = exportCanvas.toDataURL('image/png');
        await props.onSave(dataUrl);
        toast.success('图片标注已保存');
      }
    } catch (err: any) {
      toast.error(`保存失败: ${err?.message || String(err)}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div class={`w-full h-full flex flex-col bg-[#f9fafb] overflow-hidden select-none ${props.class || ''}`}>
      {/* 顶部标注工具条 */}
      {!props.readonly && (
        <AnnotationToolbar
          currentTool={currentTool()}
          onSelectTool={setCurrentTool}
          currentColor={currentColor()}
          onSelectColor={setCurrentColor}
          currentWidth={currentWidth()}
          onSelectWidth={setCurrentWidth}
          canUndo={undoStack().length > 0}
          canRedo={redoStack().length > 0}
          onUndo={handleUndo}
          onRedo={handleRedo}
          onClear={handleClear}
          onSave={handleSave}
          onCancel={props.onCancel}
          saving={saving()}
        />
      )}

      {/* 主画布交互视口 */}
      <div
        ref={containerRef}
        class="flex-1 w-full h-full overflow-auto flex items-center justify-center p-4 relative"
      >
        <div class="relative shadow-md rounded-lg overflow-hidden bg-white max-w-full max-h-full">
          <canvas ref={baseCanvasRef} class="block max-w-full max-h-[75vh] object-contain" />
          <canvas
            ref={overlayCanvasRef}
            class="absolute inset-0 w-full h-full cursor-crosshair"
            onMouseDown={onMouseDown}
            onMouseMove={onMouseMove}
            onMouseUp={onMouseUp}
          />
        </div>
      </div>
    </div>
  );
};
