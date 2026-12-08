/**
 * CalligraphyPad — 全生态米字格书法手写采样画板
 * 支持高 DPI Pointer 压感笔迹采集、单字/多字双格并排、归一化笔画矢量输出与撤销清空。
 */
import { createEffect, createMemo, createSignal, For, onSettled, Show } from '../utils/solidCompat';
import { Button } from './Button';

export type StrokePolyline = [number, number][];

export interface CalligraphyCellResult {
  char: string;
  strokes: StrokePolyline[];
}

export interface CalligraphyPadProps {
  /** 当前引导临摹/书写的字符或词组（默认 "星码"，支持多字自动分格展示） */
  targetChar?: string;
  /** 单格参考最大边长 (px)，未传时自动铺满可用容器宽度 */
  size?: number;
  /** 笔锋粗细基准 */
  strokeWidth?: number;
  /** 墨色 */
  inkColor?: string;
  /** 初始已采集笔画（单格模式生效） */
  initialStrokes?: StrokePolyline[];
  /** 笔画变更回调（返回归一化 0..1 坐标点序列） */
  onChange?: (strokes: StrokePolyline[]) => void;
  /** 确认提交回调（单字或合并笔画） */
  onConfirmChar?: (ch: string, strokes: StrokePolyline[]) => void;
  /** 多字分格采集确认回调 */
  onConfirmAll?: (items: CalligraphyCellResult[]) => void;
  class?: string;
}

interface CellItemProps {
  char: string;
  strokes: StrokePolyline[];
  lineWidth: number;
  inkColor: string;
  maxSize?: number;
  onAddStroke: (stroke: StrokePolyline) => void;
}

function CalligraphyCell(props: CellItemProps) {
  let boxRef!: HTMLDivElement;
  let canvasRef!: HTMLCanvasElement;
  const [boxWidth, setBoxWidth] = createSignal(props.maxSize ?? 220);
  const [isDrawing, setIsDrawing] = createSignal(false);
  let activeStroke: StrokePolyline = [];

  const redraw = (list: StrokePolyline[], sizePx = boxWidth()) => {
    if (!canvasRef || sizePx <= 0) return;
    const ctx = canvasRef.getContext('2d');
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    const targetW = Math.round(sizePx * dpr);
    if (canvasRef.width !== targetW || canvasRef.height !== targetW) {
      canvasRef.width = targetW;
      canvasRef.height = targetW;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, sizePx, sizePx);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = props.inkColor;
    ctx.lineWidth = props.lineWidth;

    for (const stroke of list) {
      if (stroke.length < 2) continue;
      ctx.beginPath();
      ctx.moveTo(stroke[0][0] * sizePx, stroke[0][1] * sizePx);
      for (let i = 1; i < stroke.length; i++) {
        ctx.lineTo(stroke[i][0] * sizePx, stroke[i][1] * sizePx);
      }
      ctx.stroke();
    }
  };

  onSettled(() => {
    const syncSize = () => {
      if (!boxRef) return;
      const w = Math.round(boxRef.clientWidth);
      if (w > 0) {
        setBoxWidth(w);
        redraw(props.strokes, w);
      }
    };
    syncSize();
    const ro = new ResizeObserver(syncSize);
    if (boxRef) ro.observe(boxRef);
    return () => ro.disconnect();
  });

  createEffect(
    () => ({ list: props.strokes, w: props.lineWidth, ink: props.inkColor }),
    (next) => redraw(next.list)
  );

  const normPoint = (e: PointerEvent): [number, number] => {
    const rect = canvasRef.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const y = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
    return [Number(x.toFixed(4)), Number(y.toFixed(4))];
  };

  const handlePointerDown = (e: PointerEvent) => {
    canvasRef.setPointerCapture(e.pointerId);
    setIsDrawing(true);
    activeStroke = [normPoint(e)];
  };

  const handlePointerMove = (e: PointerEvent) => {
    if (!isDrawing()) return;
    activeStroke.push(normPoint(e));
    redraw([...props.strokes, activeStroke]);
  };

  const handlePointerUp = () => {
    if (!isDrawing()) return;
    setIsDrawing(false);
    if (activeStroke.length >= 2) {
      props.onAddStroke([...activeStroke]);
    } else {
      redraw(props.strokes);
    }
    activeStroke = [];
  };

  return (
    <div
      ref={boxRef}
      class="relative w-full aspect-square rounded-2xl border-2 border-dashed border-gray-300 bg-white overflow-hidden select-none touch-none"
      style={props.maxSize ? { 'max-width': `${props.maxSize}px` } : undefined}
    >
      {/* 米字格底纹 */}
      <svg class="absolute inset-0 w-full h-full pointer-events-none text-gray-200" viewBox="0 0 100 100">
        <line x1="50" y1="0" x2="50" y2="100" stroke="currentColor" stroke-width="0.6" stroke-dasharray="2 2" />
        <line x1="0" y1="50" x2="100" y2="50" stroke="currentColor" stroke-width="0.6" stroke-dasharray="2 2" />
        <line x1="0" y1="0" x2="100" y2="100" stroke="currentColor" stroke-width="0.5" stroke-dasharray="2 2" />
        <line x1="100" y1="0" x2="0" y2="100" stroke="currentColor" stroke-width="0.5" stroke-dasharray="2 2" />
      </svg>

      {/* 半透明参考字模 */}
      <Show when={props.char}>
        <div
          class="absolute inset-0 flex items-center justify-center pointer-events-none font-serif text-gray-100 select-none"
          style={{ 'font-size': `${Math.max(48, Math.round(boxWidth() * 0.56))}px`, 'line-height': '1' }}
        >
          {props.char}
        </div>
      </Show>

      <canvas
        ref={canvasRef}
        class="relative z-10 block w-full h-full cursor-crosshair"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      />
    </div>
  );
}

export function CalligraphyPad(props: CalligraphyPadProps) {
  const chars = createMemo(() => {
    if (props.targetChar === '') return [''];
    const raw = (props.targetChar ?? '星码').trim();
    const list = Array.from(raw);
    return list.length > 0 ? list : [''];
  });

  const [cellStrokes, setCellStrokes] = createSignal<StrokePolyline[][]>([]);
  const [history, setHistory] = createSignal<number[]>([]);

  const lineW = () => props.strokeWidth ?? 6;
  const ink = () => props.inkColor ?? '#111827';

  createEffect(
    () => ({ chars: chars(), init: props.initialStrokes }),
    (next) => {
      const nextGrid = next.chars.map((_, idx) => (idx === 0 && next.init ? [...next.init] : []));
      setCellStrokes(nextGrid);
      setHistory([]);
    }
  );

  const totalStrokes = createMemo(() => cellStrokes().reduce((acc, list) => acc + list.length, 0));

  const emitChange = (grid: StrokePolyline[][]) => {
    props.onChange?.(grid.flat());
  };

  const handleAddStroke = (cellIdx: number, stroke: StrokePolyline) => {
    const next = cellStrokes().map((list, idx) => (idx === cellIdx ? [...list, stroke] : list));
    setCellStrokes(next);
    setHistory((prev) => [...prev, cellIdx]);
    emitChange(next);
  };

  const handleUndo = () => {
    const hist = history();
    if (hist.length === 0) return;
    const targetIdx = hist[hist.length - 1];
    const next = cellStrokes().map((list, idx) => (idx === targetIdx ? list.slice(0, -1) : list));
    setCellStrokes(next);
    setHistory(hist.slice(0, -1));
    emitChange(next);
  };

  const handleClear = () => {
    const next = chars().map(() => []);
    setCellStrokes(next);
    setHistory([]);
    emitChange(next);
  };

  const handleConfirm = () => {
    const list = chars();
    const grid = cellStrokes();
    props.onConfirmAll?.(list.map((ch, idx) => ({ char: ch, strokes: grid[idx] ?? [] })));
    props.onConfirmChar?.(list.join(''), grid.flat());
  };

  const gridColsClass = () => {
    const len = chars().length;
    if (len <= 1) return 'grid-cols-1 justify-items-center';
    if (len === 2) return 'grid-cols-2';
    return 'grid-cols-2 sm:grid-cols-3';
  };

  return (
    <div class={['w-full flex flex-col items-stretch gap-3', props.class]}>
      <div class={['grid gap-3 w-full', gridColsClass()]}>
        <For keyed={false} each={chars()}>
          {(ch, idx) => (
            <CalligraphyCell
              char={ch()}
              strokes={cellStrokes()[idx] ?? []}
              lineWidth={lineW()}
              inkColor={ink()}
              maxSize={chars().length === 1 ? props.size : undefined}
              onAddStroke={(s) => handleAddStroke(idx, s)}
            />
          )}
        </For>
      </div>

      <div class="flex items-center justify-between w-full gap-2">
        <div class="flex items-center gap-1.5">
          <Button size="sm" variant="outline" disabled={totalStrokes() === 0} onClick={handleUndo}>
            <span class="i-carbon-undo mr-1" />
            撤销
          </Button>
          <Button size="sm" variant="ghost" disabled={totalStrokes() === 0} onClick={handleClear}>
            <span class="i-carbon-erase mr-1" />
            清空
          </Button>
        </div>

        <Show when={props.onConfirmChar || props.onConfirmAll}>
          <Button
            size="sm"
            variant="primary"
            disabled={totalStrokes() === 0}
            onClick={handleConfirm}
          >
            <span class="i-carbon-checkmark mr-1" />
            {chars().length > 1 ? `保存 (${totalStrokes()} 笔)` : `保存该字 (${totalStrokes()} 笔)`}
          </Button>
        </Show>
      </div>
    </div>
  );
}
