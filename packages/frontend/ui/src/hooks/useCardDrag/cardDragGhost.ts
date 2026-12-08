import type { CardDragPayload } from './types';

export interface CardDragGhostController {
  updatePosition: (clientX: number, clientY: number) => void;
  setMode: (mode: 'card' | 'menu') => void;
  destroy: () => void;
}

/**
 * 创建拖拽跟随镜像控制器 (Ghost)
 * 支持双形态自适应无缝变形：
 * 1. 内容区卡片形态 (Card Mode)：1:1 保持原始卡片尺寸、内容与阴影质感；
 * 2. 侧边栏菜单项形态 (Menu Mode)：进入左侧菜单时，自适应变形成与 SidebarItem 对齐的精巧胶囊，绝不遮挡视线，精准感知插槽位置。
 */
export function createCardDragGhost(
  card: CardDragPayload,
  startX: number,
  startY: number,
  sourceElement?: HTMLElement | null
): CardDragGhostController {
  let grabOffsetX = 0;
  let grabOffsetY = 0;
  let cardWidth = 220;
  let cardHeight = 80;

  const ghostEl = document.createElement('div');
  ghostEl.id = 'xm-card-drag-ghost';
  ghostEl.style.position = 'fixed';
  ghostEl.style.zIndex = '9999999';
  ghostEl.style.pointerEvents = 'none';
  ghostEl.style.margin = '0';
  ghostEl.style.boxSizing = 'border-box';
  ghostEl.style.opacity = '1';
  ghostEl.style.borderRadius = '16px';
  ghostEl.style.overflow = 'hidden';
  ghostEl.style.boxShadow = 'none';
  ghostEl.style.transition =
    'width 0.16s cubic-bezier(0.4, 0, 0.2, 1), height 0.16s cubic-bezier(0.4, 0, 0.2, 1), border-radius 0.16s ease';
  ghostEl.style.willChange = 'transform, left, top, width, height';

  // 1. 卡片形态容器
  const cardView = document.createElement('div');
  cardView.className = 'xm-drag-card-view';
  cardView.style.width = '100%';
  cardView.style.height = '100%';
  cardView.style.boxSizing = 'border-box';

  if (sourceElement) {
    const rect = sourceElement.getBoundingClientRect();
    cardWidth = rect.width;
    cardHeight = rect.height;
    grabOffsetX = startX - rect.left;
    grabOffsetY = startY - rect.top;

    const cloned = sourceElement.cloneNode(true) as HTMLElement;
    cloned.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
    cardView.appendChild(cloned);
  } else {
    grabOffsetX = 60;
    grabOffsetY = 30;
    const fallbackBox = document.createElement('div');
    fallbackBox.textContent = card.name || card.label || '卡片';
    fallbackBox.style.padding = '12px 16px';
    fallbackBox.style.backgroundColor = 'var(--bg-elevated, #ffffff)';
    fallbackBox.style.border = '1px solid var(--border, #cbd5e1)';
    fallbackBox.style.borderRadius = '1rem';
    cardView.appendChild(fallbackBox);
  }

  ghostEl.style.width = `${cardWidth}px`;
  ghostEl.style.height = `${cardHeight}px`;

  // 2. 菜单项胶囊容器（变形对齐左侧 SidebarItem 规格）
  const menuView = document.createElement('div');
  menuView.className = 'xm-drag-menu-view';
  menuView.style.display = 'none';
  menuView.style.width = '100%';
  menuView.style.height = '100%';
  menuView.style.padding = '0 12px';
  menuView.style.borderRadius = '12px';
  menuView.style.backgroundColor = 'var(--bg-elevated, #ffffff)';
  menuView.style.border = '2px solid var(--brand, #10b981)';
  menuView.style.boxShadow =
    '0 12px 30px -4px rgba(var(--brand-rgb, 16, 185, 129), 0.45), 0 0 16px rgba(var(--brand-rgb, 16, 185, 129), 0.25)';
  menuView.style.alignItems = 'center';
  menuView.style.justifyContent = 'space-between';
  menuView.style.gap = '8px';
  menuView.style.boxSizing = 'border-box';
  menuView.style.color = 'var(--brand, #10b981)';

  const leftBox = document.createElement('div');
  leftBox.style.display = 'flex';
  leftBox.style.alignItems = 'center';
  leftBox.style.gap = '10px';
  leftBox.style.minWidth = '0';
  leftBox.style.flex = '1';

  const iconEl = document.createElement('div');
  iconEl.className = `${card.icon || 'i-carbon-star'} text-base shrink-0`;
  iconEl.style.color = 'var(--brand, #10b981)';

  const textEl = document.createElement('span');
  textEl.textContent = card.name || card.label || '快捷方式';
  textEl.style.fontSize = '13px';
  textEl.style.fontWeight = '700';
  textEl.style.color = 'var(--brand, #10b981)';
  textEl.style.overflow = 'hidden';
  textEl.style.textOverflow = 'ellipsis';
  textEl.style.whiteSpace = 'nowrap';

  leftBox.appendChild(iconEl);
  leftBox.appendChild(textEl);

  menuView.appendChild(leftBox);

  ghostEl.appendChild(cardView);
  ghostEl.appendChild(menuView);

  document.body.appendChild(ghostEl);

  let currentMode: 'card' | 'menu' = 'card';
  const MENU_WIDTH = 180;
  const MENU_HEIGHT = 40;
  let currentOffsetX = grabOffsetX;
  let currentOffsetY = grabOffsetY;

  return {
    setMode: (mode: 'card' | 'menu') => {
      if (mode === currentMode) return;
      currentMode = mode;
      if (mode === 'menu') {
        cardView.style.display = 'none';
        menuView.style.display = 'flex';
        ghostEl.style.width = `${MENU_WIDTH}px`;
        ghostEl.style.height = `${MENU_HEIGHT}px`;
        ghostEl.style.borderRadius = '12px';
        ghostEl.style.boxShadow = 'none';
        currentOffsetX = MENU_WIDTH / 2;
        currentOffsetY = MENU_HEIGHT / 2;
      } else {
        menuView.style.display = 'none';
        cardView.style.display = 'block';
        ghostEl.style.width = `${cardWidth}px`;
        ghostEl.style.height = `${cardHeight}px`;
        ghostEl.style.borderRadius = '16px';
        ghostEl.style.boxShadow = 'none';
        currentOffsetX = grabOffsetX;
        currentOffsetY = grabOffsetY;
      }
    },
    updatePosition: (clientX: number, clientY: number) => {
      ghostEl.style.left = `${clientX - currentOffsetX}px`;
      ghostEl.style.top = `${clientY - currentOffsetY}px`;
    },
    destroy: () => {
      ghostEl.remove();
    },
  };
}
