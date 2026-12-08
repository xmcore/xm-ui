import { Component, createEffect, onSettled, createTrackedEffect } from 'solid-js';
import type { WhiteboardElement, WhiteboardTool, WhiteboardViewport, Point, FillStyle } from './WhiteboardTypes';
import { renderWhiteboardElement } from './roughRender';

export interface WhiteboardCanvasProps {
  tool: WhiteboardTool;
  strokeColor: string;
  fillColor: string;
  fillStyle: FillStyle;
  strokeWidth: number;
  roughness: number;
  elements: WhiteboardElement[];
  onChangeElements: (els: WhiteboardElement[]) => void;
  viewport: WhiteboardViewport;
  onViewportChange: (vp: WhiteboardViewport) => void;
  class?: string;
}

export const WhiteboardCanvas: Component<WhiteboardCanvasProps> = (props) => {
  let canvasRef: HTMLCanvasElement | undefined;
  let containerRef: HTMLDivElement | undefined;

  let isDrawing = false;
  let isPanning = false;
  let startPt: Point = { x: 0, y: 0 };
  let currentDrawingEl: WhiteboardElement | null = null;

  const scrollX = () => (Number.isFinite(props.viewport?.scrollX) ? props.viewport.scrollX : 0);
  const scrollY = () => (Number.isFinite(props.viewport?.scrollY) ? props.viewport.scrollY : 0);
  const zoom = () => (Number.isFinite(props.viewport?.zoom) && props.viewport.zoom > 0 ? props.viewport.zoom : 1);

  const toWorldPt = (clientPt: Point): Point => {
    if (!canvasRef) return clientPt;
    const rect = canvasRef.getBoundingClientRect();
    return { x: (clientPt.x - rect.left - scrollX()) / zoom(), y: (clientPt.y - rect.top - scrollY()) / zoom() };
  };

  const redraw = () => {
    if (!canvasRef) return;
    const ctx = canvasRef.getContext('2d');
    if (!ctx) return;

    const w = canvasRef.width;
    const h = canvasRef.height;
    if (w <= 0 || h <= 0) return;
    ctx.clearRect(0, 0, w, h);

    const z = zoom();
    const sx = scrollX();
    const sy = scrollY();

    // 绘制精细网格点阵
    ctx.save();
    ctx.fillStyle = '#e2e8f0';
    const gridSize = 24 * z;
    const offsetX = ((sx % gridSize) + gridSize) % gridSize;
    const offsetY = ((sy % gridSize) + gridSize) % gridSize;
    for (let x = offsetX; x < w; x += gridSize) {
      for (let y = offsetY; y < h; y += gridSize) {
        ctx.fillRect(x - 1, y - 1, 2, 2);
      }
    }
    ctx.restore();

    // 应用视口矩阵
    ctx.save();
    ctx.translate(sx, sy);
    ctx.scale(z, z);

    // 绘制所有已确认图元
    for (const el of props.elements) {
      renderWhiteboardElement(ctx, el);
    }

    // 绘制当前正在拖拽的临时图元
    if (currentDrawingEl) {
      renderWhiteboardElement(ctx, currentDrawingEl);
    }

    ctx.restore();
  };

  createTrackedEffect(() => {
    // 显式读取追踪依赖触发重绘
    if (props.elements.length >= 0 && zoom() > 0 && Number.isFinite(scrollX()) && Number.isFinite(scrollY())) {
      redraw();
    }
  });

  const handleResize = () => {
    if (!canvasRef || !containerRef) return;
    const nextW = containerRef.clientWidth;
    const nextH = containerRef.clientHeight;
    if (nextW > 0 && nextH > 0) {
      canvasRef.width = nextW;
      canvasRef.height = nextH;
      redraw();
    }
  };

  onSettled(() => {
    handleResize();
    window.addEventListener('resize', handleResize);
    const el = containerRef;
    el?.addEventListener('wheel', onWheel, { passive: false });
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && el) {
      ro = new ResizeObserver(() => handleResize());
      ro.observe(el);
    }
    return () => {
      window.removeEventListener('resize', handleResize);
      el?.removeEventListener('wheel', onWheel);
      ro?.disconnect();
    };
  });

  const onPointerDown = (e: PointerEvent) => {
    if (e.button === 1 || props.tool === 'hand' || e.spaceKey) {
      isPanning = true;
      startPt = { x: e.clientX, y: e.clientY };
      return;
    }

    if (e.button !== 0) return;
    isDrawing = true;
    const worldPt = toWorldPt({ x: e.clientX, y: e.clientY });
    startPt = worldPt;

    if (props.tool === 'eraser') {
      eraseAt(worldPt);
      return;
    }

    if (props.tool === 'text') {
      const text = prompt('请输入手绘文本内容：');
      if (text && text.trim()) {
        const newEl: WhiteboardElement = {
          id: `text_${Date.now()}`,
          type: 'text',
          x: worldPt.x,
          y: worldPt.y,
          width: 100,
          height: 30,
          strokeColor: props.strokeColor,
          fillColor: 'transparent',
          fillStyle: 'none',
          strokeWidth: props.strokeWidth,
          roughness: props.roughness,
          opacity: 1,
          text: text.trim(),
          fontSize: 22,
          seed: Math.floor(Math.random() * 1000000),
        };
        props.onChangeElements([...props.elements, newEl]);
      }
      isDrawing = false;
      return;
    }

    if (['rectangle', 'diamond', 'ellipse', 'arrow', 'line'].includes(props.tool)) {
      currentDrawingEl = {
        id: `el_${Date.now()}`,
        type: props.tool as any,
        x: worldPt.x,
        y: worldPt.y,
        width: 0,
        height: 0,
        strokeColor: props.strokeColor,
        fillColor: props.fillColor,
        fillStyle: props.fillStyle,
        strokeWidth: props.strokeWidth,
        roughness: props.roughness,
        opacity: 1,
        seed: Math.floor(Math.random() * 1000000),
      };
      redraw();
    } else if (props.tool === 'freedraw') {
      currentDrawingEl = {
        id: `draw_${Date.now()}`,
        type: 'freedraw',
        x: worldPt.x,
        y: worldPt.y,
        width: 0,
        height: 0,
        strokeColor: props.strokeColor,
        fillColor: 'transparent',
        fillStyle: 'none',
        strokeWidth: props.strokeWidth,
        roughness: props.roughness,
        opacity: 1,
        points: [{ x: 0, y: 0 }],
        seed: Math.floor(Math.random() * 1000000),
      };
      redraw();
    }
  };

  const onPointerMove = (e: PointerEvent) => {
    if (isPanning) {
      const dx = e.clientX - startPt.x;
      const dy = e.clientY - startPt.y;
      startPt = { x: e.clientX, y: e.clientY };
      props.onViewportChange({
        zoom: zoom(),
        scrollX: scrollX() + dx,
        scrollY: scrollY() + dy,
      });
      return;
    }

    if (!isDrawing) return;
    const worldPt = toWorldPt({ x: e.clientX, y: e.clientY });

    if (props.tool === 'eraser') {
      eraseAt(worldPt);
      return;
    }

    if (!currentDrawingEl) return;

    if (['rectangle', 'diamond', 'ellipse', 'arrow', 'line'].includes(currentDrawingEl.type)) {
      currentDrawingEl.width = worldPt.x - currentDrawingEl.x;
      currentDrawingEl.height = worldPt.y - currentDrawingEl.y;
      redraw();
    } else if (currentDrawingEl.type === 'freedraw') {
      currentDrawingEl.points?.push({ x: worldPt.x - currentDrawingEl.x, y: worldPt.y - currentDrawingEl.y });
      redraw();
    }
  };

  const onPointerUp = () => {
    isPanning = false;
    if (isDrawing && currentDrawingEl) {
      // 规整反向拉扯的宽高
      if (['rectangle', 'diamond', 'ellipse'].includes(currentDrawingEl.type)) {
        if (currentDrawingEl.width < 0) {
          currentDrawingEl.x += currentDrawingEl.width;
          currentDrawingEl.width = Math.abs(currentDrawingEl.width);
        }
        if (currentDrawingEl.height < 0) {
          currentDrawingEl.y += currentDrawingEl.height;
          currentDrawingEl.height = Math.abs(currentDrawingEl.height);
        }
      }
      if (
        (currentDrawingEl.type === 'freedraw' && (currentDrawingEl.points?.length || 0) > 1) ||
        Math.hypot(currentDrawingEl.width, currentDrawingEl.height) > 4
      ) {
        props.onChangeElements([...props.elements, currentDrawingEl]);
      }
      currentDrawingEl = null;
      redraw();
    }
    isDrawing = false;
  };

  const eraseAt = (pt: Point) => {
    const remaining = props.elements.filter((el) => {
      const minX = Math.min(el.x, el.x + el.width) - 10;
      const maxX = Math.max(el.x, el.x + el.width) + 10;
      const minY = Math.min(el.y, el.y + el.height) - 10;
      const maxY = Math.max(el.y, el.y + el.height) + 10;
      return !(pt.x >= minX && pt.x <= maxX && pt.y >= minY && pt.y <= maxY);
    });
    if (remaining.length !== props.elements.length) {
      props.onChangeElements(remaining);
    }
  };

  const onWheel = (e: WheelEvent) => {
    e.preventDefault();
    if (e.ctrlKey || e.metaKey) {
      const newZoom = Math.min(Math.max(zoom() * (e.deltaY < 0 ? 1.1 : 0.9), 0.2), 4.0);
      props.onViewportChange({ scrollX: scrollX(), scrollY: scrollY(), zoom: newZoom });
    } else {
      props.onViewportChange({ zoom: zoom(), scrollX: scrollX() - e.deltaX, scrollY: scrollY() - e.deltaY });
    }
  };

  return (
    <div
      ref={containerRef}
      class={['relative w-full h-full overflow-hidden select-none touch-none', props.class]}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
    >
      <canvas ref={canvasRef} class="block w-full h-full cursor-crosshair" />
    </div>
  );
};
