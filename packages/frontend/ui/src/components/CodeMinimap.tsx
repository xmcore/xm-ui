import { Component, createMemo, createSignal, For, onCleanup } from 'solid-js';

export interface CodeMinimapProps {
  /** 文本全文内容 */
  content: string;
  /** 当前可见起始行号 (1-indexed) */
  visibleStartLine?: number;
  /** 当前可见行数 */
  visibleLineCount?: number;
  /** 点击或拖拽缩略图行触发滚动定位回调 */
  onScrollToLine?: (line: number) => void;
  /** 缩略图宽度 (默认 80px) */
  width?: number;
  /** 自定义外层 Class */
  class?: string;
}

/**
 * CodeMinimap — 对标 Sublime Text 标志性右侧微缩鹰眼代码鸟瞰地图组件
 * 沉淀至 @xmcore/ui，供 某内部产品、某内部产品 等文本/代码产品通用复用
 * 单文件严格 ≤ 300 行死锁
 */
export const CodeMinimap: Component<CodeMinimapProps> = (props) => {
  let containerRef: HTMLDivElement | undefined;
  const [isDragging, setIsDragging] = createSignal(false);

  // 解析并缓存每行的字符长度与缩进深度 (最大采样 800 行以保持 60fps 流畅)
  const linePreviews = createMemo(() => {
    const raw = props.content || '';
    const lines = raw.split('\n');
    return lines.slice(0, 1000).map((l) => {
      const trimmed = l.trimStart();
      const indent = Math.min(l.length - trimmed.length, 30);
      const len = Math.min(trimmed.length, 45);
      return {
        indent: indent * 2,
        width: Math.max(len * 1.5, 4),
        isEmpty: len === 0,
      };
    });
  });

  const totalLines = () => Math.max(linePreviews().length, 1);
  const visibleStart = () => Math.max(props.visibleStartLine || 1, 1);
  const visibleCount = () => Math.max(props.visibleLineCount || 20, 1);

  // 计算视口滑块在缩略图中的高亮百分比区间
  const viewportTopPercent = () => {
    return Math.min(((visibleStart() - 1) / totalLines()) * 100, 95);
  };

  const viewportHeightPercent = () => {
    return Math.min(Math.max((visibleCount() / totalLines()) * 100, 4), 100);
  };

  const handlePointerDown = (e: MouseEvent) => {
    if (!containerRef) return;
    setIsDragging(true);
    handleScrollByPointer(e);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (isDragging()) {
      handleScrollByPointer(e);
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    window.removeEventListener('mousemove', handleMouseMove);
    window.removeEventListener('mouseup', handleMouseUp);
  };

  const handleScrollByPointer = (e: MouseEvent) => {
    if (!containerRef || !props.onScrollToLine) return;
    const rect = containerRef.getBoundingClientRect();
    const offsetY = Math.max(0, Math.min(e.clientY - rect.top, rect.height));
    const ratio = offsetY / rect.height;
    const targetLine = Math.max(1, Math.round(ratio * totalLines()));
    props.onScrollToLine(targetLine);
  };

  onCleanup(() => {
    window.removeEventListener('mousemove', handleMouseMove);
    window.removeEventListener('mouseup', handleMouseUp);
  });

  return (
    <div
      ref={containerRef}
      class={[
        'relative h-full shrink-0 select-none overflow-hidden bg-[#fafafa] border-l border-[#e5e7eb] cursor-pointer transition-colors',
        props.class || '',
      ].join(' ')}
      style={{ width: `${props.width || 80}px` }}
      onMouseDown={handlePointerDown}
      title="代码鹰眼微缩地图 (拖拽或点击快速跳转)"
    >
      {/* 每一行的微型模拟字符块 */}
      <div class="w-full h-full p-1 flex flex-col gap-[2px] overflow-hidden pointer-events-none opacity-85">
        <For keyed={false} each={linePreviews()}>
          {(line) => (
            <div class="h-[2px] w-full flex items-center">
              {!line().isEmpty && (
                <div
                  class="h-[2px] rounded-sm bg-[rgba(156,163,175,0.6)]"
                  style={{
                    'margin-left': `${line().indent}px`,
                    width: `${line().width}px`,
                  }}
                />
              )}
            </div>
          )}
        </For>
      </div>

      {/* 浮动半透明视口遮罩 (标明当前可视区域) */}
      <div
        class="absolute left-0 right-0 border-y border-[var(--brand)] bg-[rgba(249,115,22,0.15)] pointer-events-none transition-all duration-75 shadow-sm"
        style={{
          top: `${viewportTopPercent()}%`,
          height: `${viewportHeightPercent()}%`,
        }}
      />
    </div>
  );
};
