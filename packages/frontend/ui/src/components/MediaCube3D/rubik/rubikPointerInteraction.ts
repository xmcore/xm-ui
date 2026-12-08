/**
 * rubikPointerInteraction.ts — 3×3×3 魔方射线拾取、亲手拧层投影与全向环视手势绑定
 * - 左键命中子块并滑动：沿切向实时拧动对应魔方层
 * - 魔方外空白拖拽 / 右键拖拽：360° 自由环视观察整颗魔方与内部粒子星核
 * 单文件严格 ≤ 300 行
 */
import * as THREE from 'three';
import type { CubieNode } from './rubikCubieGeometry';
import type { RubikLayerController, RubikAxis } from './rubikLayerTurn';

export interface RubikInteractionContext {
  dom: HTMLElement;
  camera: THREE.PerspectiveCamera;
  rootGroup: THREE.Group;
  cubies: CubieNode[];
  layerCtrl: RubikLayerController;
  getRotation: () => { rotX: number; rotY: number };
  setRotation: (rotX: number, rotY: number) => void;
  onHoverChange: (hovered: boolean) => void;
  onDraggingChange: (dragging: boolean) => void;
}

export function bindRubikPointerInteraction(ctx: RubikInteractionContext): () => void {
  const { dom, camera, rootGroup, cubies, layerCtrl } = ctx;
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();

  let pointerMode: 'none' | 'orbit' | 'slice-pending' = 'none';
  let startX = 0;
  let startY = 0;
  let startRotX = 0;
  let startRotY = 0;
  let hitCubie: CubieNode | null = null;
  const hitNormalWorld = new THREE.Vector3();

  const dispatchSliceTurn = (dx: number, dy: number) => {
    if (!hitCubie) return;
    const invRoot = rootGroup.quaternion.clone().invert();
    const localNormal = hitNormalWorld.clone().applyQuaternion(invRoot);
    const ax = Math.abs(localNormal.x);
    const ay = Math.abs(localNormal.y);
    const az = Math.abs(localNormal.z);
    const normalVec = new THREE.Vector3(
      ax >= ay && ax >= az ? Math.sign(localNormal.x) : 0,
      ay > ax && ay >= az ? Math.sign(localNormal.y) : 0,
      az > ax && az > ay ? Math.sign(localNormal.z) : 0,
    );

    const dragLocal = new THREE.Vector3(dx, -dy, 0).normalize().applyQuaternion(invRoot);
    const rotAxisVec = new THREE.Vector3().crossVectors(normalVec, dragLocal);

    const rx = Math.abs(rotAxisVec.x);
    const ry = Math.abs(rotAxisVec.y);
    const rz = Math.abs(rotAxisVec.z);

    let axis: RubikAxis = 'y';
    let dir: 1 | -1 = 1;
    let layer: -1 | 0 | 1 = 0;

    if (rx >= ry && rx >= rz) {
      axis = 'x';
      dir = rotAxisVec.x >= 0 ? 1 : -1;
      layer = hitCubie.gx as -1 | 0 | 1;
    } else if (ry >= rx && ry >= rz) {
      axis = 'y';
      dir = rotAxisVec.y >= 0 ? 1 : -1;
      layer = hitCubie.gy as -1 | 0 | 1;
    } else {
      axis = 'z';
      dir = rotAxisVec.z >= 0 ? 1 : -1;
      layer = hitCubie.gz as -1 | 0 | 1;
    }
    layerCtrl.enqueueMove({ axis, layer, dir, duration: 0.34 }, true);
  };

  const onPointerDown = (e: PointerEvent) => {
    if (e.button !== 0 && e.button !== 2) return;
    dom.setPointerCapture?.(e.pointerId);
    const cur = ctx.getRotation();
    startX = e.clientX;
    startY = e.clientY;
    startRotX = cur.rotX;
    startRotY = cur.rotY;

    const rect = dom.getBoundingClientRect();
    ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(ndc, camera);

    if (e.button === 0 && !layerCtrl.isBusy()) {
      const groups = cubies.map((c) => c.group);
      const hits = raycaster.intersectObjects(groups, true);
      if (hits.length > 0 && hits[0].face) {
        const hitObj = hits[0].object;
        const found = cubies.find(
          (c) => c.group === hitObj || c.group.children.includes(hitObj),
        );
        if (found) {
          hitCubie = found;
          hitNormalWorld
            .copy(hits[0].face.normal)
            .transformDirection(hitObj.matrixWorld)
            .normalize();
          pointerMode = 'slice-pending';
          ctx.onDraggingChange(true);
          return;
        }
      }
    }

    pointerMode = 'orbit';
    ctx.onDraggingChange(true);
  };

  const onPointerMove = (e: PointerEvent) => {
    if (pointerMode === 'none') return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;

    if (pointerMode === 'slice-pending' && hitCubie) {
      if (Math.hypot(dx, dy) < 12) return;
      dispatchSliceTurn(dx, dy);
      pointerMode = 'none';
      hitCubie = null;
      ctx.onDraggingChange(false);
      return;
    }

    if (pointerMode === 'orbit') {
      const nextY = startRotY + dx * 0.0085;
      const nextX = Math.max(-1.25, Math.min(1.25, startRotX + dy * 0.0085));
      ctx.setRotation(nextX, nextY);
    }
  };

  const reset = () => {
    if (pointerMode === 'none') return;
    pointerMode = 'none';
    hitCubie = null;
    ctx.onDraggingChange(false);
  };
  const onPointerUp = (e: PointerEvent) => {
    reset();
    try { dom.releasePointerCapture?.(e.pointerId); } catch { /* ignore */ }
  };
  // 指针被外层手势接管（如长按拖到桌面）时收不到 pointerup：按捕获丢失收尾，避免环视状态悬挂
  const onLostCapture = () => reset();

  const onEnter = () => ctx.onHoverChange(true);
  const onLeave = () => ctx.onHoverChange(false);
  const onContext = (e: Event) => e.preventDefault();

  dom.addEventListener('pointerenter', onEnter);
  dom.addEventListener('pointerleave', onLeave);
  dom.addEventListener('pointerdown', onPointerDown);
  dom.addEventListener('pointermove', onPointerMove);
  dom.addEventListener('pointerup', onPointerUp);
  dom.addEventListener('pointercancel', onPointerUp);
  dom.addEventListener('lostpointercapture', onLostCapture);
  dom.addEventListener('contextmenu', onContext);

  return () => {
    dom.removeEventListener('pointerenter', onEnter);
    dom.removeEventListener('pointerleave', onLeave);
    dom.removeEventListener('pointerdown', onPointerDown);
    dom.removeEventListener('pointermove', onPointerMove);
    dom.removeEventListener('pointerup', onPointerUp);
    dom.removeEventListener('pointercancel', onPointerUp);
    dom.removeEventListener('lostpointercapture', onLostCapture);
    dom.removeEventListener('contextmenu', onContext);
  };
}
