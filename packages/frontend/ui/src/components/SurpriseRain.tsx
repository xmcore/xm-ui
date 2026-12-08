import { onCleanup, createSignal, createEffect, Show, For, createTrackedEffect } from '../utils/solidCompat';
export interface SurpriseRainProps {
  open: boolean;
  emojis?: string[];
  count?: number;
}

interface RainPiece {
  id: number;
  type: 'color-block' | 'emoji';
  char?: string;
  color?: string;
  left: number;
  delay: number;
  duration: number;
  size: number;
  shape?: 'circle' | 'square' | 'stripe';
  isExploded: boolean;
}

interface ExplodingPiece {
  id: string;
  x: number;
  y: number;
  dx: number;
  dy: number;
  color: string;
  size: number;
  shape: 'circle' | 'square';
}

export function SurpriseRain(props: SurpriseRainProps) {
  const [pieces, setPieces] = createSignal<RainPiece[]>([]);
  const [explodingPieces, setExplodingPieces] = createSignal<ExplodingPiece[]>([]);

  // 动态注入粒子雨下落与爆炸样式，确保其在各端/各应用中不因缺少 css 文件而失效
  createTrackedEffect(() => {
    if (typeof document !== 'undefined') {
      if (!document.getElementById('xm-rain-falling-style')) {
        const style = document.createElement('style');
        style.id = 'xm-rain-falling-style';
        style.textContent = `
          .surprise-rain-item {
            position: absolute;
            top: 0;
            animation-name: surpriseRainFalling;
            animation-timing-function: linear;
            animation-iteration-count: infinite;
            opacity: 0;
            cursor: pointer;
            user-select: none;
            transition: transform 0.15s ease-out;
            will-change: transform, opacity;
          }
          .surprise-rain-item:hover {
            transform: scale(1.3);
          }
          @keyframes surpriseRainFalling {
            0% { transform: translateY(-80px) rotate(0deg); opacity: 0; }
            8% { opacity: 1; }
            90% { opacity: 1; }
            100% { transform: translateY(105vh) rotate(720deg); opacity: 0; }
          }
        `;
        document.head.appendChild(style);
      }

      if (!document.getElementById('xm-rain-explosion-style')) {
        const style = document.createElement('style');
        style.id = 'xm-rain-explosion-style';
        style.textContent = `
          @keyframes xm-rain-explosion-particle {
            0% {
              opacity: 1;
              transform: translate(0, 0) scale(1) rotate(0deg);
            }
            80% {
              opacity: 0.8;
            }
            100% {
              opacity: 0;
              transform: translate(var(--xm-dx), var(--xm-dy)) scale(0.15) rotate(270deg);
            }
          }
        `;
        document.head.appendChild(style);
      }
    }
  });

  // 初始化雨落粒子
  const initRain = () => {
    const listCount = props.count ?? 120;
    const confettiColors = ['#FF6B6B', '#FFD93D', '#6BCB77', '#4D96FF', '#FF9FF3', '#FFF56D', '#A8E6CF', '#9b5de5', '#f15bb5', '#00f5d4'];
    const emojis = props.emojis ?? ['🌸', '🎁', '🎉', '🎊', '❤️', '✨', '🎈', '🌟', '🌹', '🍀', '🍬', '🥂'];
    const shapes: ('circle' | 'square' | 'stripe')[] = ['circle', 'square', 'stripe'];

    const newPieces = Array.from({ length: listCount }, (_, i) => {
      const type = Math.random() < 0.45 ? 'emoji' : 'color-block';
      const left = Math.random() * 96; // 留出 4% 的右侧富余以防横向溢出滚动
      const delay = Math.random() * 5.0; // 0 ~ 5s 的随机延迟分布

      if (type === 'emoji') {
        // 表情下落速度要慢：6.5s ~ 13s 产生缓慢飘浮感
        const duration = 6.5 + Math.random() * 6.5;
        return {
          id: i,
          type,
          char: emojis[i % emojis.length],
          left,
          delay,
          duration,
          size: 24 + Math.random() * 20, // 增加表情大小：24px ~ 44px
          isExploded: false,
        };
      } else {
        // 彩纸下落速度稍快：4.0s ~ 7.0s 产生飞舞错落感
        const duration = 4.0 + Math.random() * 3.0;
        return {
          id: i,
          type,
          color: confettiColors[i % confettiColors.length],
          left,
          delay,
          duration,
          size: 12 + Math.random() * 12, // 增加彩屑色块大小：12px ~ 24px
          shape: shapes[i % shapes.length],
          isExploded: false,
        };
      }
    });

    setPieces(newPieces);
    setExplodingPieces([]);
  };

  let lastOpen = false;
  createTrackedEffect(() => {
    const currentOpen = !!props.open;
    if (currentOpen === lastOpen) return;
    lastOpen = currentOpen;

    if (currentOpen) {
      initRain();
    } else {
      setPieces([]);
      setExplodingPieces([]);
    }
  });

  // 获取表情的特有色彩匹配列表，用以渲染粒子
  const getExplosionColors = (piece: RainPiece) => {
    if (piece.type === 'color-block') {
      const base = piece.color || '#6BCB77';
      return [base, '#FFFFFF', `${base}cc`];
    }

    const char = piece.char || '🌸';
    switch (char) {
      case '🌸':
      case '🌹':
        return ['#FFB6C1', '#FF69B4', '#FF3366', '#FFE4E1', '#FFF0F5'];
      case '🎁':
      case '❤️':
        return ['#FF0000', '#FF4500', '#FF3366', '#FFA500', '#FF8C00', '#FFFFFF'];
      case '✨':
      case '🌟':
        return ['#FFD700', '#FFFF00', '#FFFFFF', '#FFE4B5', '#FFFACD'];
      case '🎉':
      case '🎊':
        return ['#FF6B6B', '#FFD93D', '#6BCB77', '#4D96FF', '#FF9FF3', '#9b5de5', '#00f5d4'];
      case '🎈':
        return ['#FF4D4D', '#FFB347', '#FF6B6B', '#3399FF', '#85E3FF', '#FFFFFF'];
      case '🍀':
        return ['#6BCB77', '#32CD32', '#3CB371', '#00FF7F', '#98FB98', '#E0EEE0'];
      default:
        return ['#FF6B6B', '#FFD93D', '#6BCB77', '#4D96FF', '#FF9FF3', '#9b5de5'];
    }
  };

  // 生成粒子爆炸物理运动细节
  const handleItemClick = (e: MouseEvent, piece: RainPiece) => {
    e.stopPropagation();

    // 1. 设置该粒子被爆破，隐藏在雨落中
    setPieces((prev) =>
      prev.map((p) => (p.id === piece.id ? { ...p, isExploded: true } : p))
    );

    // 2. 物理坐标（clientX, clientY）
    const x = e.clientX;
    const y = e.clientY;

    // 3. 多样化爆炸小微粒
    const colors = getExplosionColors(piece);
    const particleCount = 12 + Math.floor(Math.random() * 6); // 每次 12 ~ 17 个微粒，各具形态
    const explosionId = Math.random().toString(36).slice(2, 9);

    const newExploding: ExplodingPiece[] = Array.from({ length: particleCount }).map((_, i) => {
      // 360 度圆周向外随机扩散
      const angle = Math.random() * Math.PI * 2;
      // 随机扩散速度与范围
      const speed = 50 + Math.random() * 85; 
      const dx = Math.cos(angle) * speed;
      const dy = Math.sin(angle) * speed;

      return {
        id: `${explosionId}-${i}`,
        x,
        y,
        dx,
        dy,
        color: colors[i % colors.length],
        size: 7 + Math.random() * 7, // 增加碎片大小：7px ~ 14px 更加饱满
        shape: Math.random() > 0.4 ? 'circle' : 'square',
      };
    });

    setExplodingPieces((prev) => [...prev, ...newExploding]);

    // 1.2s 动画结束后，自动垃圾回收已失效的爆炸微粒，防止无限 DOM 累加导致内存卡顿
    setTimeout(() => {
      const idsToRemove = newExploding.map((p) => p.id);
      setExplodingPieces((prev) => prev.filter((p) => !idsToRemove.includes(p.id)));
    }, 1200);
  };

  return (
    <>
      {/* ── 粒子雨下落层 ── */}
      <div 
        class="absolute inset-0 overflow-hidden pointer-events-none z-10"
        style={{ "contain": "layout style paint", "will-change": "transform" }}
      >
        <For each={pieces()} keyed={(piece) => piece.id}>
          {(piece) => (
            <Show when={!piece().isExploded}>
              <div
                class="surprise-rain-item flex items-center justify-center pointer-events-auto"
                style={{
                  left: `${piece().left}%`,
                  width: `${piece().size}px`,
                  height: `${piece().size}px`,
                  'animation-delay': `${piece().delay}s`,
                  'animation-duration': `${piece().duration}s`,
                  'font-size': piece().type === 'emoji' ? `${piece().size}px` : undefined,
                }}
                onMouseEnter={(e) => handleItemClick(e, piece())}
              >
                <Show
                  when={piece().type === 'emoji'}
                  fallback={
                    <div
                      class="w-full h-full"
                      style={{
                        'background-color': piece().color,
                        'border-radius': piece().shape === 'circle' ? '50%' : piece().shape === 'stripe' ? '1px' : '3px',
                        transform: piece().shape === 'stripe' ? 'rotate(45deg) scaleX(0.3)' : undefined,
                      }}
                    />
                  }
                >
                  {piece().char}
                </Show>
              </div>
            </Show>
          )}
        </For>
      </div>

      {/* ── 粒子爆炸二级扩散层 ── */}
      <div class="fixed inset-0 overflow-hidden pointer-events-none z-[1003]">
        <For each={explodingPieces()} keyed={(piece) => piece.id}>
          {(piece) => (
            <div
              style={{
                position: 'fixed',
                left: `${piece().x}px`,
                top: `${piece().y}px`,
                width: `${piece().size}px`,
                height: `${piece().size}px`,
                background: piece().color,
                'border-radius': piece().shape === 'circle' ? '50%' : '3px',
                '--xm-dx': `${piece().dx}px`,
                '--xm-dy': `${piece().dy}px`,
                animation: 'xm-rain-explosion-particle 1.1s cubic-bezier(0.1, 0.8, 0.3, 1) forwards',
              }}
            />
          )}
        </For>
      </div>
    </>
  );
}
