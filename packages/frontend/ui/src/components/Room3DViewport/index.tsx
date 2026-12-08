import { Component, For, Show, createEffect, createMemo, createSignal, onSettled } from 'solid-js';
import { Button } from '../Button';
import { Tag } from '../Tag';
import { buildRoomPropMesh, type Room3DItem } from './buildRoomMesh';

export type { Room3DItem };

export interface Room3DViewportProps {
  /** 房间名称 */
  roomName: string;
  /** 房间主题风格 */
  themeCode?: 'cozy' | 'nordic' | 'cyber_light';
  /** 房间内摆件列表 */
  items: Room3DItem[];
  /** 当前选中的摆件 ID */
  selectedItemId?: string;
  /** 是否处于潜入偷宝模式（true=访客偷宝，false=房主布置） */
  raidMode?: boolean;
  /** 容器高度类名 */
  heightClass?: string;
  /** 选中摆件回调 */
  onSelectItem?: (item: Room3DItem) => void;
  /** 点击“偷取/解锁”或“设置题锁”主操作按钮回调 */
  onPrimaryAction?: (item: Room3DItem) => void;
}

/** 通用 3D 立体房间空间视口组件（支持 360° 环视、射线拾取与 WebGL 降级） */
export const Room3DViewport: Component<Room3DViewportProps> = (props) => {
  let hostRef: HTMLDivElement | undefined;
  const [webglReady, setWebglReady] = createSignal(true);
  const [yaw, setYaw] = createSignal(0.65);
  const [pitch, setPitch] = createSignal(0.55);
  const [zoom, setZoom] = createSignal(7.4);

  const selectedItem = createMemo(() =>
    props.items.find((it) => it.id === props.selectedItemId)
  );

  let rebuildItemsFn: ((items: Room3DItem[], selectedId?: string) => void) | undefined;

  onSettled(() => {
    const el = hostRef;
    if (!el) return;
    let disposed = false;
    let frameId = 0;
    let renderer: any;
    let cleanupDrag = () => {};

    (async () => {
      try {
        const THREE = await import('three');
        if (disposed) return;

        const w = el.clientWidth || 640;
        const h = el.clientHeight || 360;
        const scene = new THREE.Scene();
        scene.background = new THREE.Color(
          props.themeCode === 'cyber_light' ? 0xf1f5f9 : 0xf8fafc
        );

        const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 60);
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
        renderer.setSize(w, h);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.shadowMap.enabled = true;
        el.innerHTML = '';
        el.appendChild(renderer.domElement);

        scene.add(new THREE.AmbientLight(0xffffff, 0.85));
        const dirLight = new THREE.DirectionalLight(0xfff7ed, 0.9);
        dirLight.position.set(4.5, 7, 5);
        dirLight.castShadow = true;
        scene.add(dirLight);

        const floor = new THREE.Mesh(
          new THREE.BoxGeometry(7.2, 0.16, 7.2),
          new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.8 })
        );
        floor.position.y = -0.08;
        floor.receiveShadow = true;
        scene.add(floor);

        const grid = new THREE.GridHelper(7, 14, 0xcbd5e1, 0xe2e8f0);
        grid.position.y = 0.005;
        scene.add(grid);

        const wallMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 });
        const backWall = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.2, 0.14), wallMat);
        backWall.position.set(0, 1.52, -3.55);
        const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.2, 7.2), wallMat);
        leftWall.position.set(-3.55, 1.52, 0);
        scene.add(backWall, leftWall);

        const propGroup = new THREE.Group();
        scene.add(propGroup);

        rebuildItemsFn = (list, selectedId) => {
          propGroup.clear();
          for (const it of list) {
            propGroup.add(buildRoomPropMesh(THREE, it, it.id === selectedId));
          }
        };
        rebuildItemsFn(props.items, props.selectedItemId);

        const raycaster = new THREE.Raycaster();
        let dragging = false;
        let moved = false;
        let lastX = 0;
        let lastY = 0;

        const onDown = (ev: PointerEvent) => {
          dragging = true;
          moved = false;
          lastX = ev.clientX;
          lastY = ev.clientY;
        };
        const onMove = (ev: PointerEvent) => {
          if (!dragging) return;
          const dx = ev.clientX - lastX;
          const dy = ev.clientY - lastY;
          if (Math.abs(dx) > 3 || Math.abs(dy) > 3) moved = true;
          lastX = ev.clientX;
          lastY = ev.clientY;
          setYaw((v) => v - dx * 0.008);
          setPitch((v) => Math.max(0.22, Math.min(1.25, v + dy * 0.006)));
        };
        const onUp = (ev: PointerEvent) => {
          if (!dragging) return;
          dragging = false;
          if (!moved && renderer) {
            const rect = renderer.domElement.getBoundingClientRect();
            const ndc = new THREE.Vector2(
              ((ev.clientX - rect.left) / (rect.width || 1)) * 2 - 1,
              -((ev.clientY - rect.top) / (rect.height || 1)) * 2 + 1
            );
            raycaster.setFromCamera(ndc, camera);
            const hits = raycaster.intersectObjects(propGroup.children, true);
            const hitItem = hits[0]?.object?.userData?.item as Room3DItem | undefined;
            if (hitItem) props.onSelectItem?.(hitItem);
          }
        };
        const onWheel = (ev: WheelEvent) => {
          ev.preventDefault();
          setZoom((z) => Math.max(4.5, Math.min(11, z + ev.deltaY * 0.004)));
        };

        const dom = renderer.domElement as HTMLCanvasElement;
        dom.addEventListener('pointerdown', onDown);
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
        dom.addEventListener('wheel', onWheel, { passive: false });
        cleanupDrag = () => {
          dom.removeEventListener('pointerdown', onDown);
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
          dom.removeEventListener('wheel', onWheel);
        };

        const ro = new ResizeObserver(() => {
          if (!el || !renderer) return;
          const nw = el.clientWidth || 640;
          const nh = el.clientHeight || 360;
          camera.aspect = nw / nh;
          camera.updateProjectionMatrix();
          renderer.setSize(nw, nh);
        });
        ro.observe(el);

        const tick = () => {
          if (disposed) return;
          const r = zoom();
          const p = pitch();
          const y = yaw();
          camera.position.set(
            r * Math.cos(p) * Math.sin(y),
            r * Math.sin(p) + 0.8,
            r * Math.cos(p) * Math.cos(y)
          );
          camera.lookAt(0, 0.6, 0);
          renderer.render(scene, camera);
          frameId = requestAnimationFrame(tick);
        };
        tick();

        return () => ro.disconnect();
      } catch {
        setWebglReady(false);
      }
    })();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      cleanupDrag();
      renderer?.dispose?.();
    };
  });

  createEffect(
    () => [props.items, props.selectedItemId] as const,
    ([items, selectedId]) => {
      rebuildItemsFn?.(items, selectedId);
    }
  );

  return (
    <div class="relative w-full rounded-xl border border-gray-200 bg-white overflow-hidden">
      <div class="flex items-center justify-between px-3.5 py-2.5 border-b border-gray-100 bg-[#f9fafb]">
        <div class="flex items-center gap-2">
          <span class="i-carbon-3d-mpr-toggle text-base text-[var(--brand)]" />
          <span class="text-xs font-semibold text-gray-900">{props.roomName}</span>
          <Tag type="brand" size="sm">
            {props.raidMode ? '潜入偷宝模式' : '空间布置模式'}
          </Tag>
        </div>
        <span class="text-xs text-gray-500">拖拽环视 · 滚轮缩放 · 点击摆件交互</span>
      </div>

      <Show
        when={webglReady()}
        fallback={
          <div class="p-4 bg-[#f9fafb] min-h-[240px] grid grid-cols-2 sm:grid-cols-4 gap-2">
            <For each={props.items} keyed={false}>
              {(item) => (
                <Button
                  size="sm"
                  variant={item().id === props.selectedItemId ? 'primary' : 'outline'}
                  onClick={() => props.onSelectItem?.(item())}
                >
                  <span class={item().hasQuizLock ? 'i-carbon-locked mr-1' : 'i-carbon-cube mr-1'} />
                  {item().name}
                </Button>
              )}
            </For>
          </div>
        }
      >
        <div ref={hostRef} class={['w-full cursor-grab active:cursor-grabbing', props.heightClass || 'h-[320px]']} />
      </Show>

      <Show when={selectedItem()}>
        {(sel) => (
          <div class="px-3.5 py-2.5 border-t border-gray-100 bg-white flex items-center justify-between gap-2 flex-wrap">
            <div class="flex items-center gap-2 text-xs">
              <span class={sel().hasQuizLock ? 'i-carbon-locked text-[var(--brand)]' : 'i-carbon-cube text-gray-500'} />
              <span class="font-semibold text-gray-900">{sel().name}</span>
              <Show when={sel().hasQuizLock}>
                <Tag type="warning" size="sm">{sel().lockedHint || '已设防盗题锁'}</Tag>
              </Show>
            </div>
            <Show when={props.onPrimaryAction}>
              <Button size="sm" variant="primary" onClick={() => props.onPrimaryAction?.(sel())}>
                {props.raidMode ? '答题偷取' : '配置防盗题锁'}
              </Button>
            </Show>
          </div>
        )}
      </Show>
    </div>
  );
};
