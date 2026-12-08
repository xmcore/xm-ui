import type * as THREE from 'three';

export interface Room3DItem {
  id: string;
  name: string;
  modelKey: string;
  posX: number;
  posY: number;
  posZ: number;
  rotY: number;
  hasQuizLock?: boolean;
  lockedHint?: string;
}

/** 构建单个 3D 立体房间摆件网格组 */
export function buildRoomPropMesh(
  three: typeof THREE,
  item: Room3DItem,
  isSelected: boolean
): THREE.Group {
  const g = new three.Group();
  const wood = new three.MeshStandardMaterial({ color: 0xc9966b, roughness: 0.65 });
  const dark = new three.MeshStandardMaterial({ color: 0x334155, roughness: 0.45 });
  const gold = new three.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.3, metalness: 0.65 });
  const green = new three.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.6 });
  const accent = new three.MeshStandardMaterial({ color: 0x6366f1, roughness: 0.35 });

  if (item.modelKey === 'desk') {
    const top = new three.Mesh(new three.BoxGeometry(1.3, 0.08, 0.7), wood);
    top.position.y = 0.65;
    top.castShadow = true;
    g.add(top);
    for (const [lx, lz] of [[-0.55, -0.25], [0.55, -0.25], [-0.55, 0.25], [0.55, 0.25]]) {
      const leg = new three.Mesh(new three.BoxGeometry(0.08, 0.62, 0.08), dark);
      leg.position.set(lx, 0.31, lz);
      g.add(leg);
    }
  } else if (item.modelKey === 'shelf') {
    const body = new three.Mesh(new three.BoxGeometry(1.0, 1.45, 0.36), wood);
    body.position.y = 0.73;
    body.castShadow = true;
    g.add(body);
  } else if (item.modelKey === 'plant') {
    const pot = new three.Mesh(new three.CylinderGeometry(0.18, 0.13, 0.26, 16), wood);
    pot.position.y = 0.13;
    const leaf = new three.Mesh(new three.DodecahedronGeometry(0.26, 0), green);
    leaf.position.y = 0.44;
    leaf.castShadow = true;
    g.add(pot, leaf);
  } else if (item.modelKey === 'safe') {
    const box = new three.Mesh(new three.BoxGeometry(0.58, 0.64, 0.52), dark);
    box.position.y = 0.32;
    box.castShadow = true;
    const dial = new three.Mesh(new three.CylinderGeometry(0.1, 0.1, 0.05, 16), gold);
    dial.rotation.x = Math.PI / 2;
    dial.position.set(0.05, 0.34, 0.27);
    g.add(box, dial);
  } else if (item.modelKey === 'trophy') {
    const base = new three.Mesh(new three.BoxGeometry(0.34, 0.2, 0.34), dark);
    base.position.y = 0.1;
    const cup = new three.Mesh(new three.CylinderGeometry(0.16, 0.08, 0.32, 16), gold);
    cup.position.y = 0.38;
    cup.castShadow = true;
    g.add(base, cup);
  } else {
    const cube = new three.Mesh(new three.BoxGeometry(0.45, 0.45, 0.45), accent);
    cube.position.y = 0.23;
    cube.castShadow = true;
    g.add(cube);
  }

  if (isSelected) {
    const ring = new three.Mesh(
      new three.RingGeometry(0.45, 0.54, 24),
      new three.MeshBasicMaterial({ color: 0x6366f1, side: three.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.02;
    g.add(ring);
  }

  g.position.set(item.posX, item.posY, item.posZ);
  g.rotation.y = item.rotY;
  g.userData = { item };
  g.traverse((obj: any) => {
    obj.userData = { item };
  });
  return g;
}
