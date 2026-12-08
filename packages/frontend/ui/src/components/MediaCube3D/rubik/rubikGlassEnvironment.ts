/**
 * rubikGlassEnvironment.ts — 玻璃魔方的影棚环境反射（PMREM）+ 布光 + 环绕流光灯
 *
 * 玻璃质感 90% 来自「有东西可反射」：没有环境贴图时 transmission 材质只是一块发灰的半透明体。
 * 这里程序化搭一个暗场影棚（顶部柔光箱 + 两侧灯带 + 品牌色背光 + 高光点），烘焙为 PMREM，
 * 并让环境随时间与重低音缓慢旋转，使高光在玻璃棱面上流动。
 */
import * as THREE from 'three';

export interface RubikGlassEnvironment {
  update: (elapsed: number, bass: number, isPlaying: boolean) => void;
  dispose: () => void;
}

function buildStudioScene(accent: THREE.Color): { scene: THREE.Scene; dispose: () => void } {
  const scene = new THREE.Scene();
  const geo = new THREE.BoxGeometry(1, 1, 1);
  const mats: THREE.Material[] = [];

  const shellMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.018, 0.024, 0.042), side: THREE.BackSide });
  mats.push(shellMat);
  const shell = new THREE.Mesh(geo, shellMat);
  shell.scale.setScalar(40);
  scene.add(shell);

  const panel = (
    color: THREE.Color, power: number,
    pos: [number, number, number], size: [number, number, number],
  ) => {
    const mat = new THREE.MeshBasicMaterial({ color: color.clone().multiplyScalar(power) });
    mats.push(mat);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...pos);
    mesh.scale.set(...size);
    scene.add(mesh);
  };

  const white = new THREE.Color(1, 1, 1);
  const cool = new THREE.Color(0.62, 0.78, 1);
  const warm = new THREE.Color(1, 0.86, 0.7);
  const tint = accent.clone().lerp(white, 0.25);

  panel(white, 5, [0, 12, 2], [8, 0.4, 5]); // 顶部主柔光箱
  panel(cool, 6.5, [-13, 2, 3], [0.4, 12, 1.6]); // 左侧冷色竖向灯带
  panel(warm, 5, [13, 1, -2], [0.4, 9, 1.2]); // 右侧暖色竖向灯带
  panel(tint, 6, [0, -2, -14], [16, 2, 0.4]); // 品牌色背光
  panel(tint, 2.2, [0, -12, 0], [8, 0.4, 8]); // 品牌色地面反光
  panel(white, 22, [7, 8, 10], [1.2, 1.2, 0.4]); // 高光点（棱角闪烁）
  panel(white, 18, [-8, 6, 9], [0.9, 0.9, 0.4]);
  panel(cool, 14, [3, -5, 12], [5, 0.25, 0.4]); // 前下细长灯条

  return {
    scene,
    dispose: () => {
      geo.dispose();
      for (const m of mats) m.dispose();
    },
  };
}

export function createRubikGlassEnvironment(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  accent: THREE.Color,
): RubikGlassEnvironment {
  const studio = buildStudioScene(accent);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTarget = pmrem.fromScene(studio.scene, 0.03);
  pmrem.dispose();
  studio.dispose();
  scene.environment = envTarget.texture;
  scene.environmentIntensity = 1;

  const lights: THREE.Light[] = [];
  const add = <T extends THREE.Light>(light: T, x: number, y: number, z: number): T => {
    light.position.set(x, y, z);
    scene.add(light);
    lights.push(light);
    return light;
  };

  add(new THREE.AmbientLight(0xf4f7ff, 0.3), 0, 0, 0);
  add(new THREE.DirectionalLight(0xffffff, 1.25), 4.5, 6.2, 6.8);
  add(new THREE.DirectionalLight(0xc8d8ff, 0.5), -2.5, 2.2, 5.5);
  add(new THREE.DirectionalLight(accent.clone().lerp(new THREE.Color('#ffffff'), 0.6), 0.9), -5.5, -3.2, -4);

  // 两盏环绕流光灯：在玻璃棱面上拖出移动高光，随重低音增亮
  const glintA = add(new THREE.PointLight(0xffffff, 0, 0, 2), 3, 1, 3);
  const glintB = add(new THREE.PointLight(accent.clone().lerp(new THREE.Color('#ffffff'), 0.35), 0, 0, 2), -3, -1, 3);

  const update = (elapsed: number, bass: number, isPlaying: boolean) => {
    const speed = isPlaying ? 0.16 : 0.06;
    scene.environmentRotation.set(Math.sin(elapsed * 0.11) * 0.18, elapsed * speed, 0);
    scene.environmentIntensity = (isPlaying ? 0.8 : 0.7) + bass * 0.5;

    const a = elapsed * (isPlaying ? 0.9 : 0.35);
    glintA.position.set(Math.cos(a) * 3.3, 1.5 + Math.sin(a * 0.7) * 1.1, Math.sin(a) * 3.3);
    glintB.position.set(Math.cos(a + Math.PI) * 3.1, -1.2 + Math.cos(a * 0.6) * 0.9, Math.sin(a + Math.PI) * 3.1);
    glintA.intensity = 5 + bass * 22;
    glintB.intensity = 4 + bass * 18;
  };

  const dispose = () => {
    for (const l of lights) {
      l.removeFromParent();
      l.dispose();
    }
    if (scene.environment === envTarget.texture) scene.environment = null;
    envTarget.dispose();
  };

  return { update, dispose };
}
