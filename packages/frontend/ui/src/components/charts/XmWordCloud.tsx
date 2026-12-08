import { createMemo, For, Show } from '../../utils/solidCompat';
import { CHART_BRAND_PALETTE } from './brandPalette';
export interface WordItem {
  text: string;
  value: number;
}

export interface XmWordCloudProps {
  data: WordItem[];
  width?: number;
  height?: number;
  colors?: string[];
  maxFontSize?: number;
  minFontSize?: number;
  class?: string;
}

interface PlacedWord {
  text: string;
  x: number;
  y: number;
  fontSize: number;
  color: string;
}

interface BoundingBox {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export function XmWordCloud(props: XmWordCloudProps) {
  const width = () => props.width ?? 320;
  const height = () => props.height ?? 220;
  const maxFontSize = () => props.maxFontSize ?? 28;
  const minFontSize = () => props.minFontSize ?? 11;
  const colors = () => props.colors || CHART_BRAND_PALETTE;

  // 核心阿基米德螺旋防碰撞布局计算
  const layoutWords = createMemo(() => {
    const rawData = props.data || [];
    if (rawData.length === 0) return [];

    // 1. 按数值降序排列
    const sorted = [...rawData].sort((a, b) => b.value - a.value);
    const maxVal = sorted[0].value;
    const minVal = sorted[sorted.length - 1].value;
    const valRange = maxVal - minVal || 1;

    const cx = width() / 2;
    const cy = height() / 2;
    const placedBoxes: BoundingBox[] = [];
    const result: PlacedWord[] = [];
    const palette = colors();

    // 碰撞检测辅助函数
    const isOverlapping = (b1: BoundingBox, b2: BoundingBox) => {
      // 增加 1px 的安全空隙
      return !(b1.x2 + 1 < b2.x1 || 
               b1.x1 - 1 > b2.x2 || 
               b1.y2 + 1 < b2.y1 || 
               b1.y1 - 1 > b2.y2);
    };

    sorted.forEach((item, idx) => {
      // 线性插值映射字体大小
      const fontSize = minFontSize() + ((item.value - minVal) / valRange) * (maxFontSize() - minFontSize());
      
      // 估算单个英文字符/汉字在当前字号下的物理包围框大小 (以 0.65 为宽高比系数)
      const textLen = item.text.length;
      const boxW = textLen * fontSize * 0.62;
      const boxH = fontSize * 0.9;

      let angle = 0;
      let radius = 0;
      let x = cx;
      let y = cy;
      let hasPlaced = false;

      // 沿阿基米德螺旋线寻找未碰撞的空白点 (最多尝试 800 次)
      for (let step = 0; step < 800; step++) {
        // 矩形对齐的左上和右下坐标
        const x1 = x - boxW / 2;
        const y1 = y - boxH / 2;
        const x2 = x + boxW / 2;
        const y2 = y + boxH / 2;

        const currentBox: BoundingBox = { x1, y1, x2, y2 };

        // 检查与此前所有已放置单词是否碰撞
        let collide = false;
        for (let i = 0; i < placedBoxes.length; i++) {
          if (isOverlapping(currentBox, placedBoxes[i])) {
            collide = true;
            break;
          }
        }

        // 若无碰撞，则记录并退出搜索
        if (!collide) {
          placedBoxes.push(currentBox);
          result.push({
            text: item.text,
            x,
            y,
            fontSize,
            color: palette[idx % palette.length]
          });
          hasPlaced = true;
          break;
        }

        // 沿螺旋线向外偏转
        angle += 0.25;
        radius = 1.35 * angle;
        x = cx + radius * Math.cos(angle);
        y = cy + radius * Math.sin(angle);

        // 如果飘出画布范围则收回强行妥协
        if (x < 0 || x > width() || y < 0 || y > height()) {
          break;
        }
      }

      // 如果螺旋线溢出尚未成功安置，则在周围随机散落兜底
      if (!hasPlaced) {
        const randAngle = Math.random() * Math.PI * 2;
        const randR = Math.min(width(), height()) * 0.35;
        result.push({
          text: item.text,
          x: cx + Math.cos(randAngle) * randR,
          y: cy + Math.sin(randAngle) * randR,
          fontSize: Math.max(minFontSize(), fontSize * 0.7),
          color: palette[idx % palette.length]
        });
      }
    });

    return result;
  });

  return (
    <div class={`relative inline-block ${props.class || ''}`} style={{ width: `${width()}px`, height: `${height()}px` }}>
      <svg width={width()} height={height()} class="overflow-visible select-none">
        <Show when={layoutWords().length === 0}>
          <rect
            x="6"
            y="6"
            width={Math.max(0, width() - 12)}
            height={Math.max(0, height() - 12)}
            rx="12"
            fill="var(--brand-10, #f3f4f6)"
            stroke="rgba(var(--brand-rgb), 0.35)"
            stroke-dasharray="5 4"
          />
        </Show>
        <For keyed={false} each={layoutWords()}>
          {(w) => {
            const word = w();
            return (
              <text
                x={word.x}
                y={word.y}
                fill={word.color}
                font-size={`${word.fontSize}px`}
                font-weight="bold"
                text-anchor="middle"
                dominant-baseline="middle"
                class="transition-all duration-300 hover:scale-[1.08] origin-center cursor-pointer hover:fill-opacity-80 drop-shadow-sm font-sans"
                style={{ "transform-origin": `${word.x}px ${word.y}px` }}
              >
                {word.text}
              </text>
            );
          }}
        </For>
      </svg>
    </div>
  );
}
