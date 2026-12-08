/**
 * rubikLyricOrbit.ts — 魔方土星环式 3D 歌词光带
 *
 * 一圈倾斜的全息玻璃环绕在魔方四周（前低后高，不遮挡封面主体），环上三个字槽：
 * 当前句（正前方）· 下一句（右后方）· 上一句（左后方）。换句时整环转 120°，
 * 下一句从魔方身后绕到正面，上一句退到身后 —— 歌词真正在三维空间里绕着魔方走。
 * 文字为高清字模纹理（深色描边 + 品牌色辉光），当前句带卡拉 OK 逐字扫光。
 */
import * as THREE from 'three';
import { LYRIC_RING_FRAGMENT, LYRIC_RING_VERTEX, drawLyricSlot, LYRIC_TEX_H, LYRIC_TEX_W } from './rubikLyricRingShader';

const TAU = Math.PI * 2;
const SLOT_STEP = TAU / 3;
const SLOT_SPAN = SLOT_STEP * 0.94;
const RING_TILT = 0.5;

export interface RubikLyricMotionContext {
  breathingGap: number;
  stepPitch: number;
  motionBlend: number;
}

export interface RubikLyricOrbitState {
  currentLine?: string;
  nextLine?: string;
  title?: string;
  artist?: string;
  hasTimedLyrics?: boolean;
  /** 当前句时长（秒），驱动卡拉 OK 扫光 */
  lineDuration?: number;
}

export interface RubikLyricOrbitSystem {
  setLyricState: (state: RubikLyricOrbitState) => void;
  triggerPulse: (intensity: number) => void;
  update: (
    dt: number, elapsed: number, bass: number, treble: number,
    isPlaying: boolean, motion?: RubikLyricMotionContext,
  ) => void;
  dispose: () => void;
}

interface LyricSlot {
  ctx: CanvasRenderingContext2D | null;
  texture: THREE.CanvasTexture;
  text: string;
}

export function createRubikLyricOrbit(
  scene: THREE.Scene,
  orbitRadius: number,
  accent: THREE.Color,
): RubikLyricOrbitSystem {
  const group = new THREE.Group();
  group.rotation.x = RING_TILT;
  scene.add(group);

  const slots: LyricSlot[] = [0, 1, 2].map(() => {
    const canvas = document.createElement('canvas');
    canvas.width = LYRIC_TEX_W;
    canvas.height = LYRIC_TEX_H;
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.NoColorSpace;
    texture.anisotropy = 4;
    return { ctx: canvas.getContext('2d'), texture, text: '' };
  });

  const glowColor = accent.clone().lerp(new THREE.Color('#ffffff'), 0.22).convertLinearToSRGB();
  const uniforms = {
    uTex0: { value: slots[0].texture },
    uTex1: { value: slots[1].texture },
    uTex2: { value: slots[2].texture },
    uAlpha: { value: new THREE.Vector3(0, 0, 0) },
    uFocus: { value: new THREE.Vector3(1, 0, 0) },
    uFrac: { value: new THREE.Vector3(0.5, 0.5, 0.5) },
    uOffset: { value: 0 },
    uSpan: { value: SLOT_SPAN },
    uProgress: { value: 0 },
    uTime: { value: 0 },
    uBass: { value: 0 },
    uPulse: { value: 0 },
    uAccent: { value: new THREE.Vector3(glowColor.r, glowColor.g, glowColor.b) },
  };

  const ringHeight = orbitRadius * SLOT_SPAN * (LYRIC_TEX_H / LYRIC_TEX_W);
  const ringGeo = new THREE.CylinderGeometry(orbitRadius, orbitRadius, ringHeight, 160, 1, true);
  const ringMat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: LYRIC_RING_VERTEX,
    fragmentShader: LYRIC_RING_FRAGMENT,
    transparent: true,
    premultipliedAlpha: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
  });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.renderOrder = 20; // 在玻璃魔方之后绘制：前半环压在魔方前，后半环被魔方正确遮挡
  group.add(ring);

  // 反向倾斜的陀螺仪细环：强化「环绕」的空间层次
  const gyroGeo = new THREE.TorusGeometry(orbitRadius * 1.09, orbitRadius * 0.0028, 6, 180);
  const gyroMat = new THREE.MeshBasicMaterial({
    color: glowColor, transparent: true, opacity: 0.3, depthWrite: false, toneMapped: false,
  });
  const gyro = new THREE.Mesh(gyroGeo, gyroMat);
  gyro.renderOrder = 19;
  scene.add(gyro);

  let front = 0;
  let offset = 0;
  let targetOffset = 0;
  let timed = false;
  let progress = 0;
  let lineDuration = 4;
  let pulse = 0;
  const alphaTarget = [0, 0, 0];
  const comps = ['x', 'y', 'z'] as const;

  const writeSlot = (index: number, text: string) => {
    const slot = slots[index];
    if (slot.text === text) return;
    slot.text = text;
    if (slot.ctx) uniforms.uFrac.value[comps[index]] = drawLyricSlot(slot.ctx, text);
    slot.texture.needsUpdate = true;
    uniforms.uAlpha.value[comps[index]] = 0; // 新内容从 0 淡入，避免身后硬切
    alphaTarget[index] = text ? 1 : 0;
  };

  const advance = () => {
    front = (front + 1) % 3;
    targetOffset -= SLOT_STEP;
  };

  const setLyricState = (state: RubikLyricOrbitState) => {
    timed = Boolean(state.hasTimedLyrics);
    const title = (state.title || '').trim();
    const main = (state.currentLine || '').trim() || title || '纯音乐 · 请用心聆听';
    const nextIdx = () => (front + 1) % 3;

    if (main !== slots[front].text) {
      if (!slots[front].text) {
        writeSlot(front, main);
      } else {
        if (slots[nextIdx()].text !== main) writeSlot(nextIdx(), main);
        advance();
      }
      progress = 0;
    }
    lineDuration = Math.min(12, Math.max(0.8, state.lineDuration || 4));

    if (timed) {
      writeSlot(nextIdx(), (state.nextLine || '').trim());
    } else {
      writeSlot(nextIdx(), (state.artist || '').trim());
      writeSlot((front + 2) % 3, main === title ? '请用心聆听' : title);
    }
  };

  const triggerPulse = (intensity: number) => {
    pulse = Math.max(pulse, Math.min(1.4, intensity));
  };

  const update = (
    dt: number, elapsed: number, bass: number, _treble: number,
    isPlaying: boolean, motion?: RubikLyricMotionContext,
  ) => {
    const blend = motion?.motionBlend ?? 0;
    pulse = Math.max(0, pulse - dt * 1.6);
    if (!timed) targetOffset -= dt * (isPlaying ? 0.2 : 0.07); // 无逐句歌词：曲名/歌手绕魔方缓慢巡游
    offset += (targetOffset - offset) * (1 - Math.exp(-dt * 5.2));
    if (isPlaying && timed) progress = Math.min(1.1, progress + dt / lineDuration);

    const ease = 1 - Math.exp(-dt * 6);
    for (let i = 0; i < 3; i++) {
      const c = comps[i];
      const focusTarget = !timed || i === front ? 1 : 0;
      uniforms.uFocus.value[c] += (focusTarget - uniforms.uFocus.value[c]) * ease;
      uniforms.uAlpha.value[c] += (alphaTarget[i] - uniforms.uAlpha.value[c]) * ease * 0.7;
    }
    uniforms.uOffset.value = offset + Math.sin(elapsed * 0.45) * 0.06;
    uniforms.uProgress.value = timed ? progress : 2;
    uniforms.uTime.value = elapsed;
    uniforms.uBass.value = isPlaying ? bass : 0;
    uniforms.uPulse.value = pulse;

    // 魔方层转 / 解构 / 重低音张开时光带外扩让位，棱角不穿环
    const scale = 1 + (isPlaying ? bass * 0.04 : 0) + blend * 0.12 + pulse * 0.07;
    group.scale.set(scale, 1 + pulse * 0.12, scale);
    group.rotation.x = RING_TILT + Math.sin(elapsed * 0.31) * 0.035;
    group.rotation.z = Math.sin(elapsed * 0.23) * 0.045;

    gyro.rotation.set(Math.PI / 2 - 0.55 + Math.sin(elapsed * 0.27) * 0.08, 0.38, elapsed * 0.12);
    gyro.scale.setScalar(scale);
    gyroMat.opacity = 0.2 + (isPlaying ? bass * 0.35 : 0) + pulse * 0.3;
  };

  const dispose = () => {
    for (const s of slots) s.texture.dispose();
    ringGeo.dispose();
    ringMat.dispose();
    gyroGeo.dispose();
    gyroMat.dispose();
    gyro.removeFromParent();
    group.removeFromParent();
  };

  return { setLyricState, triggerPulse, update, dispose };
}
