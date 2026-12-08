import { createSignal, onSettled, Component, Show } from '../utils/solidCompat';
import { Button } from './Button';
import { toast } from './Toast';
export interface ScreenSelectorProps { dataUrl: string; onConfirm: (file: File) => void; onCancel: () => void; }

export const ScreenSelector: Component<ScreenSelectorProps> = (props) => {
  let canvasRef: HTMLCanvasElement | undefined;
  let containerRef: HTMLDivElement | undefined;
  const [isReady, setIsReady] = createSignal(false);
  const [dragStart, setDragStart] = createSignal<{ x: number; y: number } | null>(null);
  const [dragEnd, setDragEnd] = createSignal<{ x: number; y: number } | null>(null);
  const [isDragging, setIsDragging] = createSignal(false);
  
  let bgImage: HTMLImageElement | undefined;
  
  const dpr = () => window.devicePixelRatio || 1;

  onSettled(() => {
    bgImage = new Image();
    bgImage.onload = () => {
      setIsReady(true);
      draw();
    };
    bgImage.onerror = () => {
      toast.error('加载截图失败，请重试');
      props.onCancel();
    };
    bgImage.src = props.dataUrl;

    const handleKeyDown = (e: KeyboardEvent) => { if (e.key === 'Escape') props.onCancel(); };

    const handleCanvasMouseDown = (e: MouseEvent) => {
      if (e.button !== 0) return;
      e.preventDefault();
      setDragStart({ x: e.clientX, y: e.clientY });
      setDragEnd({ x: e.clientX, y: e.clientY });
      setIsDragging(true);
      draw();
    };

    const handleCanvasDblClick = (e: MouseEvent) => {
      const rect = getSelectionRect();
      if (rect) {
        const { x, y, w, h } = rect;
        if (x <= e.clientX && e.clientX <= x + w && y <= e.clientY && e.clientY <= y + h) {
          handleConfirm();
        }
      }
    };

    const handleGlobalMouseMove = (e: MouseEvent) => {
      if (!isDragging()) return;
      setDragEnd({ x: e.clientX, y: e.clientY });
      draw();
    };

    const handleGlobalMouseUp = () => {
      if (!isDragging()) return;
      setIsDragging(false);
      const rect = getSelectionRect();
      if (!rect || rect.w < 5 || rect.h < 5) {
        setDragStart(null);
        setDragEnd(null);
        draw();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleGlobalMouseMove);
    window.addEventListener('mouseup', handleGlobalMouseUp);

    if (canvasRef) {
      canvasRef.addEventListener('mousedown', handleCanvasMouseDown);
      canvasRef.addEventListener('dblclick', handleCanvasDblClick);
    }

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleGlobalMouseMove);
      window.removeEventListener('mouseup', handleGlobalMouseUp);
      if (canvasRef) {
        canvasRef.removeEventListener('mousedown', handleCanvasMouseDown);
        canvasRef.removeEventListener('dblclick', handleCanvasDblClick);
      }
    };;
  });

  const handleResize = () => {
    if (canvasRef) {
      canvasRef.width = window.innerWidth * dpr();
      canvasRef.height = window.innerHeight * dpr();
      canvasRef.style.width = `${window.innerWidth}px`;
      canvasRef.style.height = `${window.innerHeight}px`;
      draw();
    }
  };

  const getSelectionRect = () => {
    const start = dragStart();
    const end = dragEnd();
    if (!start || !end) return null;
    
    const x = Math.min(start.x, end.x);
    const y = Math.min(start.y, end.y);
    const w = Math.abs(start.x - end.x);
    const h = Math.abs(start.y - end.y);
    return { x, y, w, h };
  };

  const draw = () => {
    if (!canvasRef || !bgImage || !isReady()) return;
    const ctx = canvasRef.getContext('2d');
    if (!ctx) return;

    const width = window.innerWidth;
    const height = window.innerHeight;
    ctx.clearRect(0, 0, canvasRef.width, canvasRef.height);
    
    ctx.save();
    ctx.scale(dpr(), dpr());
    ctx.drawImage(bgImage, 0, 0, width, height);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.fillRect(0, 0, width, height);

    const rect = getSelectionRect();
    if (rect && rect.w > 0 && rect.h > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(rect.x, rect.y, rect.w, rect.h);
      ctx.clip();
      ctx.drawImage(bgImage, 0, 0, width, height);
      ctx.restore();

      ctx.strokeStyle = '#00E5FF';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.strokeRect(rect.x, rect.y, rect.w, rect.h);
      ctx.setLineDash([]); 

      const handleSize = 6;
      ctx.fillStyle = '#00E5FF';
      ctx.fillRect(rect.x - handleSize/2, rect.y - handleSize/2, handleSize, handleSize);
      ctx.fillRect(rect.x + rect.w - handleSize/2, rect.y - handleSize/2, handleSize, handleSize);
      ctx.fillRect(rect.x - handleSize/2, rect.y + rect.h - handleSize/2, handleSize, handleSize);
      ctx.fillRect(rect.x + rect.w - handleSize/2, rect.y + rect.h - handleSize/2, handleSize, handleSize);
    }
    ctx.restore();
  };

  const handleConfirm = () => {
    const rect = getSelectionRect();
    if (!rect || !bgImage) return;

    const { x, y, w, h } = rect;
    if (w <= 0 || h <= 0) return;

    const sourceX = (x / window.innerWidth) * bgImage.naturalWidth;
    const sourceY = (y / window.innerHeight) * bgImage.naturalHeight;
    const sourceW = (w / window.innerWidth) * bgImage.naturalWidth;
    const sourceH = (h / window.innerHeight) * bgImage.naturalHeight;

    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = sourceW;
    tempCanvas.height = sourceH;
    const tempCtx = tempCanvas.getContext('2d');

    if (tempCtx) {
      tempCtx.imageSmoothingEnabled = true;
      tempCtx.imageSmoothingQuality = 'high';
      tempCtx.drawImage(
        bgImage, 
        sourceX, sourceY, sourceW, sourceH, 
        0, 0, sourceW, sourceH
      );

      tempCanvas.toBlob((blob) => {
        if (blob) {
          const file = new File([blob], `screenshot_crop_${Date.now()}.png`, { type: 'image/png' });
          props.onConfirm(file);
        } else {
          toast.error('裁剪截图失败');
        }
      }, 'image/png');
    }
  };

  const getActionsStyle = () => {
    const rect = getSelectionRect();
    if (!rect || rect.w < 20 || rect.h < 20 || isDragging()) return { display: 'none' };

    const gap = 8;
    let top = rect.y + rect.h + gap;
    let right = window.innerWidth - (rect.x + rect.w);

    if (top + 45 > window.innerHeight) {
      top = rect.y + rect.h - 45 - gap;
      if (top < 0) top = rect.y + gap;
    }
    if (right < 0) right = 10;

    return {
      position: 'absolute' as const,
      top: `${top}px`,
      right: `${right}px`,
      'z-index': 1000000,
    };
  };

  const getTooltipStyle = () => {
    const rect = getSelectionRect();
    if (!rect || isDragging()) return { display: 'none' };

    let top = rect.y - 22;
    if (top < 0) top = rect.y + 8;

    return {
      position: 'absolute' as const,
      top: `${top}px`,
      left: `${rect.x}px`,
      'z-index': 1000000,
    };
  };

  return (
    <div
      ref={containerRef}
      class="fixed inset-0 z-[999999] overflow-hidden select-none animate-fade-in bg-[rgba(0,0,0,0.1)]"
    >
      <canvas
        ref={(el) => {
          canvasRef = el;
          handleResize();
        }}
        class="block cursor-crosshair"
      />

      <Show when={!isReady()}>
        <div class="absolute inset-0 flex items-center justify-center bg-[rgba(0,0,0,0.6)] text-white gap-2">
          <div class="i-carbon-rotate-360 animate-spin text-2xl" />
          <span>正在初始化截图...</span>
        </div>
      </Show>

      {/* 顶部操作提示栏 */}
      <Show when={isReady() && !dragStart()}>
        <div class="absolute top-8 left-1/2 -translate-x-1/2 bg-[rgba(0,0,0,0.75)] backdrop-blur-md px-4 py-2 rounded-full text-white text-xs pointer-events-none flex items-center gap-2 shadow-lg border border-[rgba(255,255,255,0.1)]">
          <span class="i-ri-scissors-line text-sm text-[#00E5FF]" />
          <span>按下鼠标左键并拖拽即可框选区域，双击选区直接确认，按 ESC 键退出截图</span>
        </div>
      </Show>

      {/* 实时选区大小提示 */}
      <Show when={getSelectionRect() && !isDragging()}>
        <div
          class="bg-[rgba(0,0,0,0.75)] text-[10px] text-[#00E5FF] px-1.5 py-0.5 rounded font-mono border border-[rgba(255,255,255,0.1)] pointer-events-none shadow"
          style={getTooltipStyle()}
        >
          {Math.round(getSelectionRect()!.w)} × {Math.round(getSelectionRect()!.h)}
        </div>
      </Show>

      {/* 操作按钮栏 */}
      <Show when={getSelectionRect() && !isDragging()}>
        <div
          class="screenshot-actions flex items-center gap-1.5 p-1 rounded-xl border border-[rgba(255,255,255,0.1)] bg-[rgba(0,0,0,0.75)] backdrop-blur-md shadow-2xl scale-in"
          style={getActionsStyle()}
          onMouseDown={(e) => e.stopPropagation()}
        >
          <Button
            size="sm"
            variant="ghost"
            class="!text-white hover:!bg-[rgba(255,255,255,0.1)] !px-2.5 !py-1 text-xs"
            icon="i-carbon-close text-sm"
            onClick={() => props.onCancel()}
          >
            取消
          </Button>
          <Button
            size="sm"
            variant="primary"
            class="!bg-[#00E5FF] hover:brightness-110 !text-black font-bold !px-3 !py-1 text-xs shadow-[0_0_10px_rgba(0,229,255,0.3)]"
            icon="i-carbon-checkmark text-sm"
            onClick={handleConfirm}
          >
            确定
          </Button>
        </div>
      </Show>
    </div>
  );
};
