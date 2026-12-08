import { createMemo, type Accessor } from '../../utils/solidCompat';

export interface Gallery3dTransformInput {
  zoom: Accessor<number>;
  rotation: Accessor<number>;
  dragOffset: Accessor<number>;
  isSwiping: Accessor<boolean>;
  animDirection: Accessor<'next' | 'prev' | null>;
  panOffset?: Accessor<{ x: number; y: number }>;
  isPanning?: Accessor<boolean>;
}

/** 三联屏中心图 / 左右邻图的 3D 变换。手势状态由 useGallery3dGesture 持有。 */
export function useGallery3dTransforms(input: Gallery3dTransformInput) {
  const centerTransformStyle = createMemo(() => {
    const z = input.zoom() / 100;
    const r = input.rotation();
    const anim = input.animDirection();
    const swiping = input.isSwiping();
    const offset = input.dragOffset();
    const pan = input.panOffset?.() || { x: 0, y: 0 };
    const panning = input.isPanning?.() ?? false;

    if (swiping && offset !== 0) {
      const rotY = Number((offset * 0.07).toFixed(2));
      const zOffset = Number((-Math.abs(offset) * 0.35).toFixed(1));
      const scaleFactor = Number((1 - Math.min(Math.abs(offset) * 0.0006, 0.08)).toFixed(3));
      const op = Number((1 - Math.min(Math.abs(offset) * 0.001, 0.25)).toFixed(2));
      return {
        transform: `translate3d(calc(-50% + ${offset * 0.85}px), -50%, ${zOffset}px) rotateY(${rotY}deg) scale(${scaleFactor * z}) rotate(${r}deg)`,
        opacity: op,
        'z-index': 20,
        transition: 'none',
        'transform-origin': 'center center',
      };
    }

    if (anim === 'next') {
      return {
        transform: `translate3d(-50%, -50%, 0px) rotateY(0deg) scale(${z}) rotate(${r}deg)`,
        animation: 'xmNextToCenter 300ms cubic-bezier(0.16, 1, 0.3, 1) both',
        'z-index': 20,
        'transform-origin': 'center center',
      };
    }

    if (anim === 'prev') {
      return {
        transform: `translate3d(-50%, -50%, 0px) rotateY(0deg) scale(${z}) rotate(${r}deg)`,
        animation: 'xmPrevToCenter 300ms cubic-bezier(0.16, 1, 0.3, 1) both',
        'z-index': 20,
        'transform-origin': 'center center',
      };
    }

    const translate = (pan.x !== 0 || pan.y !== 0)
      ? `translate3d(calc(-50% + ${pan.x}px), calc(-50% + ${pan.y}px), 0px)`
      : 'translate3d(-50%, -50%, 0px)';

    return {
      transform: `${translate} rotateY(0deg) scale(${z}) rotate(${r}deg)`,
      opacity: 1,
      'z-index': 20,
      transition: panning ? 'none' : 'transform 200ms cubic-bezier(0.25, 1, 0.5, 1), opacity 260ms ease',
      'transform-origin': 'center center',
    };
  });

  const prevTransformStyle = createMemo(() => {
    const anim = input.animDirection();
    const swiping = input.isSwiping();
    const offset = input.dragOffset();

    if (swiping && offset !== 0) {
      if (offset > 0) {
        const posX = Number((-105 + (offset / 600) * 55).toFixed(2));
        const posZ = Number((-220 + offset * 1.1).toFixed(1));
        const rotY = Number((34 - (offset / 100) * 16).toFixed(2));
        const scaleFactor = Number((0.74 + (offset / 600) * 0.22).toFixed(3));
        const op = Number((0.45 + (offset / 100) * 0.3).toFixed(2));
        return {
          transform: `translate3d(${posX}%, -50%, ${posZ}px) rotateY(${rotY}deg) scale(${scaleFactor})`,
          opacity: Math.min(0.95, op),
          'z-index': 10,
          transition: 'none',
          'transform-origin': 'center center',
        };
      }
      return {
        transform: `translate3d(calc(-105% + ${offset * 0.2}px), -50%, -240px) rotateY(38deg) scale(0.7)`,
        opacity: Math.max(0.15, 0.45 + offset * 0.002),
        'z-index': 5,
        transition: 'none',
        'transform-origin': 'center center',
      };
    }

    if (anim === 'next') {
      return {
        transform: 'translate3d(-105%, -50%, -220px) rotateY(34deg) scale(0.74)',
        animation: 'xmCenterToPrev 300ms cubic-bezier(0.16, 1, 0.3, 1) both',
        'z-index': 10,
        'transform-origin': 'center center',
      };
    }

    if (anim === 'prev') {
      return {
        transform: 'translate3d(-105%, -50%, -220px) rotateY(34deg) scale(0.74)',
        animation: 'xmFadeIn 300ms cubic-bezier(0.16, 1, 0.3, 1) both',
        'z-index': 10,
        'transform-origin': 'center center',
      };
    }

    return {
      transform: 'translate3d(-105%, -50%, -220px) rotateY(34deg) scale(0.74)',
      opacity: 0.45,
      'z-index': 10,
      transition: 'transform 260ms cubic-bezier(0.25, 1, 0.5, 1), opacity 260ms ease',
      'transform-origin': 'center center',
    };
  });

  const nextTransformStyle = createMemo(() => {
    const anim = input.animDirection();
    const swiping = input.isSwiping();
    const offset = input.dragOffset();

    if (swiping && offset !== 0) {
      if (offset < 0) {
        const posX = Number((5 + (offset / 600) * 55).toFixed(2));
        const posZ = Number((-220 - offset * 1.1).toFixed(1));
        const rotY = Number((-34 - (offset / 100) * 16).toFixed(2));
        const scaleFactor = Number((0.74 - (offset / 600) * 0.22).toFixed(3));
        const op = Number((0.45 - (offset / 100) * 0.3).toFixed(2));
        return {
          transform: `translate3d(${posX}%, -50%, ${posZ}px) rotateY(${rotY}deg) scale(${scaleFactor})`,
          opacity: Math.min(0.95, op),
          'z-index': 10,
          transition: 'none',
          'transform-origin': 'center center',
        };
      }
      return {
        transform: `translate3d(calc(5% + ${offset * 0.2}px), -50%, -240px) rotateY(-38deg) scale(0.7)`,
        opacity: Math.max(0.15, 0.45 - offset * 0.002),
        'z-index': 5,
        transition: 'none',
        'transform-origin': 'center center',
      };
    }

    if (anim === 'prev') {
      return {
        transform: 'translate3d(5%, -50%, -220px) rotateY(-34deg) scale(0.74)',
        animation: 'xmCenterToNext 300ms cubic-bezier(0.16, 1, 0.3, 1) both',
        'z-index': 10,
        'transform-origin': 'center center',
      };
    }

    if (anim === 'next') {
      return {
        transform: 'translate3d(5%, -50%, -220px) rotateY(-34deg) scale(0.74)',
        animation: 'xmFadeIn 300ms cubic-bezier(0.16, 1, 0.3, 1) both',
        'z-index': 10,
        'transform-origin': 'center center',
      };
    }

    return {
      transform: 'translate3d(5%, -50%, -220px) rotateY(-34deg) scale(0.74)',
      opacity: 0.45,
      'z-index': 10,
      transition: 'transform 260ms cubic-bezier(0.25, 1, 0.5, 1), opacity 260ms ease',
      'transform-origin': 'center center',
    };
  });

  return { centerTransformStyle, prevTransformStyle, nextTransformStyle };
}
