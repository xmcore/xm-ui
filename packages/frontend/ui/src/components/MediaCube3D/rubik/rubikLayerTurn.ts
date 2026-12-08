/**
 * rubikLayerTurn.ts — 三阶魔方真机械拧层状态机、节拍自动编舞与一键磁吸复原控制器
 * 1. 支持绕 X / Y / Z 轴的 -1 / 0 / 1 任意一层 90° 丝滑阻尼旋转并更新逻辑网格坐标
 * 2. 播放期自动编舞：每隔数秒自动拧动 1~2 步再优雅逆向复原，既展现机械生命力又保证专辑封面完整可读
 * 3. 支持用户手动随机拧动、拖拽指定层拧动，以及切歌/点击时「磁吸旋涡一键归位」
 * 单文件严格 ≤ 300 行
 */
import * as THREE from 'three';
import type { CubieNode } from './rubikCubieGeometry';

export type RubikAxis = 'x' | 'y' | 'z';

export interface RubikTurnMove {
  axis: RubikAxis;
  layer: -1 | 0 | 1;
  dir: 1 | -1;
  duration?: number;
}

interface ActiveTurnState {
  move: RubikTurnMove;
  affected: CubieNode[];
  startQuats: THREE.Quaternion[];
  startCoords: Array<[number, number, number]>;
  progress: number;
  duration: number;
}

const AXIS_VECTORS: Record<RubikAxis, THREE.Vector3> = {
  x: new THREE.Vector3(1, 0, 0),
  y: new THREE.Vector3(0, 1, 0),
  z: new THREE.Vector3(0, 0, 1),
};

function easeOutBackCubic(t: number): number {
  const c1 = 1.15;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function rotateGridCoord90(
  x: number,
  y: number,
  z: number,
  axis: RubikAxis,
  dir: 1 | -1,
): [number, number, number] {
  // Three.js 右手系绕正轴旋转 dir * 90° 后的离散整数坐标
  if (axis === 'x') {
    return dir === 1 ? [x, -z, y] : [x, z, -y];
  }
  if (axis === 'y') {
    return dir === 1 ? [z, y, -x] : [-z, y, x];
  }
  return dir === 1 ? [-y, x, z] : [y, -x, z];
}

export class RubikLayerController {
  private cubies: CubieNode[];
  private queue: RubikTurnMove[] = [];
  private history: RubikTurnMove[] = [];
  private active: ActiveTurnState | null = null;

  /** 磁吸归位/切歌解构过渡进度 (0 = 未激活, >0 正在平滑插值回 home) */
  private morphTimer = 0;
  private morphDuration = 0.68;
  private morphExplode = 0;
  private morphStartQuats: THREE.Quaternion[] = [];
  private morphStartPos: THREE.Vector3[] = [];

  private autoChoreoCooldown = 3.6;
  private onStateChange?: (scrambled: boolean) => void;

  constructor(cubies: CubieNode[], onStateChange?: (scrambled: boolean) => void) {
    this.cubies = cubies;
    this.onStateChange = onStateChange;
  }

  public isScrambled(): boolean {
    for (const c of this.cubies) {
      if (c.gx !== c.homeX || c.gy !== c.homeY || c.gz !== c.homeZ) return true;
      if (c.baseQuat.angleTo(new THREE.Quaternion()) > 0.05) return true;
    }
    return this.history.length > 0;
  }

  public isBusy(): boolean {
    return this.active !== null || this.morphTimer > 0;
  }

  /** 压入一次层面 90° 扭转指令 */
  public enqueueMove(move: RubikTurnMove, recordHistory = true) {
    if (this.morphTimer > 0 || this.queue.length > 6) return;
    this.queue.push(move);
    if (recordHistory) {
      this.history.push(move);
      if (this.history.length > 24) this.history.shift();
    }
  }

  /** 随机花式拧动 N 步（供用户点击「魔方变阵」把玩） */
  public triggerPlayfulScramble(steps = 3) {
    const axes: RubikAxis[] = ['x', 'y', 'z'];
    const layers: Array<-1 | 0 | 1> = [-1, 0, 1];
    let lastAxis: RubikAxis | null = null;
    for (let i = 0; i < steps; i++) {
      const pool = axes.filter((a) => a !== lastAxis);
      const axis = pool[Math.floor(Math.random() * pool.length)];
      lastAxis = axis;
      const layer = layers[Math.floor(Math.random() * layers.length)];
      const dir: 1 | -1 = Math.random() > 0.5 ? 1 : -1;
      this.enqueueMove({ axis, layer, dir, duration: 0.36 }, true);
    }
    this.autoChoreoCooldown = 6.5;
  }

  /** 一键磁吸旋涡复原（或切歌时的解构重组动画） */
  public triggerMagneticSolve(explodeIntensity = 0.85) {
    this.queue.length = 0;
    this.history.length = 0;
    this.active = null;

    this.morphStartQuats = this.cubies.map((c) => c.group.quaternion.clone());
    this.morphStartPos = this.cubies.map((c) => c.group.position.clone());
    for (const c of this.cubies) {
      c.gx = c.homeX;
      c.gy = c.homeY;
      c.gz = c.homeZ;
      c.baseQuat.identity();
    }
    this.morphExplode = explodeIntensity;
    this.morphDuration = explodeIntensity > 1 ? 0.78 : 0.62;
    this.morphTimer = 0.001;
    this.autoChoreoCooldown = 4.2;
    this.onStateChange?.(false);
  }

  private startNextFromQueue() {
    const move = this.queue.shift();
    if (!move) return;
    const affected = this.cubies.filter((c) => {
      if (move.axis === 'x') return c.gx === move.layer;
      if (move.axis === 'y') return c.gy === move.layer;
      return c.gz === move.layer;
    });
    this.active = {
      move,
      affected,
      startQuats: affected.map((c) => c.baseQuat.clone()),
      startCoords: affected.map((c) => [c.gx, c.gy, c.gz]),
      progress: 0,
      duration: move.duration ?? 0.44,
    };
  }

  /** 每帧驱动子块空间位置、磁悬浮呼吸张合与层面扭转 */
  public update(
    dt: number,
    elapsed: number,
    stepPitch: number,
    breathingGap: number,
    isPlaying: boolean,
    bass: number,
  ) {
    // 1. 磁吸解构重组模式（切歌或点击一键复原）
    if (this.morphTimer > 0) {
      this.morphTimer += dt;
      const rawT = Math.min(1, this.morphTimer / this.morphDuration);
      const smooth = 1 - Math.pow(1 - rawT, 3);
      // 抛物线炸裂弧：中段向外旋流张开，末段精准磁吸咬合回 home
      const burstArc = Math.sin(rawT * Math.PI) * this.morphExplode;
      const swirlAngle = Math.sin(rawT * Math.PI) * 0.95 * this.morphExplode;
      const swirlQuat = new THREE.Quaternion().setFromAxisAngle(AXIS_VECTORS.y, swirlAngle);
      const identityQuat = new THREE.Quaternion();

      for (let i = 0; i < this.cubies.length; i++) {
        const c = this.cubies[i];
        const targetVec = new THREE.Vector3(
          c.homeX * (stepPitch + breathingGap),
          c.homeY * (stepPitch + breathingGap),
          c.homeZ * (stepPitch + breathingGap),
        );
        const radial = targetVec.clone().normalize().multiplyScalar(burstArc * stepPitch * (0.75 + (i % 3) * 0.22));
        const curPos = new THREE.Vector3().lerpVectors(this.morphStartPos[i], targetVec, smooth).add(radial);
        curPos.applyQuaternion(swirlQuat);
        c.group.position.copy(curPos);

        c.group.quaternion.slerpQuaternions(this.morphStartQuats[i], identityQuat, smooth);
      }

      if (rawT >= 1) {
        this.morphTimer = 0;
        this.onStateChange?.(false);
      }
      return;
    }

    // 2. 播放期自动节拍编舞：当封面处于归位状态时，每隔几秒优雅拧一层再拧回，赋予生命感
    if (isPlaying && !this.active && this.queue.length === 0) {
      this.autoChoreoCooldown -= dt * (0.85 + bass * 1.1);
      if (this.autoChoreoCooldown <= 0) {
        if (!this.isScrambled()) {
          const axes: RubikAxis[] = ['y', 'x', 'z'];
          const axis = axes[Math.floor(Math.random() * axes.length)];
          const layers: Array<-1 | 1> = [-1, 1];
          const layer = layers[Math.floor(Math.random() * layers.length)];
          const dir: 1 | -1 = Math.random() > 0.5 ? 1 : -1;
          // 编排「扭转展示 → 停顿半拍 → 丝滑归位」对称舞步，封面始终回归完整
          this.queue.push({ axis, layer, dir, duration: 0.48 });
          this.queue.push({ axis, layer, dir: (dir * -1) as 1 | -1, duration: 0.52 });
        }
        this.autoChoreoCooldown = 4.5 + Math.random() * 2.8;
      }
    }

    // 3. 启动队列中的下一个拧层动作
    if (!this.active && this.queue.length > 0) {
      this.startNextFromQueue();
    }

    // 4. 先按逻辑网格坐标 + 重低音磁悬浮呼吸间距放置所有子块
    const pitch = stepPitch + breathingGap;
    for (const c of this.cubies) {
      const floatWave = Math.sin(elapsed * 2.4 + c.phase) * (isPlaying ? 0.014 : 0.005);
      c.group.position.set(
        c.gx * pitch * (1 + floatWave),
        c.gy * pitch * (1 + floatWave),
        c.gz * pitch * (1 + floatWave),
      );
      c.group.quaternion.copy(c.baseQuat);
    }

    // 5. 若当前有正在扭转的层，对该层 9 块施加实时轴向旋转变换
    if (this.active) {
      this.active.progress += dt / this.active.duration;
      const t = Math.min(1, this.active.progress);
      const eased = easeOutBackCubic(t);
      const angle = eased * (Math.PI / 2) * this.active.move.dir;
      const axisVec = AXIS_VECTORS[this.active.move.axis];
      const rotQuat = new THREE.Quaternion().setFromAxisAngle(axisVec, angle);

      for (let i = 0; i < this.active.affected.length; i++) {
        const c = this.active.affected[i];
        const [sx, sy, sz] = this.active.startCoords[i];
        const pos = new THREE.Vector3(sx * pitch, sy * pitch, sz * pitch).applyQuaternion(rotQuat);
        c.group.position.copy(pos);
        c.group.quaternion.multiplyQuaternions(rotQuat, this.active.startQuats[i]);
      }

      if (t >= 1) {
        const finalQuat = new THREE.Quaternion().setFromAxisAngle(
          axisVec,
          (Math.PI / 2) * this.active.move.dir,
        );
        for (let i = 0; i < this.active.affected.length; i++) {
          const c = this.active.affected[i];
          const [sx, sy, sz] = this.active.startCoords[i];
          const [nx, ny, nz] = rotateGridCoord90(
            sx,
            sy,
            sz,
            this.active.move.axis,
            this.active.move.dir,
          );
          c.gx = nx;
          c.gy = ny;
          c.gz = nz;
          c.baseQuat.multiplyQuaternions(finalQuat, this.active.startQuats[i]);
          c.baseQuat.normalize();
        }
        this.active = null;
        this.onStateChange?.(this.isScrambled());
      }
    }
  }

  /** 供赤道歌词粒子环联动：拧层 / 磁吸旋涡 / 呼吸缝隙综合强度 0~1 */
  public getLyricMotionBlend(breathingGap: number, stepPitch: number): number {
    let blend = Math.min(1, (breathingGap / Math.max(0.08, stepPitch)) * 1.35);
    if (this.morphTimer > 0) {
      const rawT = Math.min(1, this.morphTimer / this.morphDuration);
      blend = Math.max(blend, Math.sin(rawT * Math.PI) * Math.min(1.15, this.morphExplode));
    }
    if (this.active) {
      const t = Math.min(1, this.active.progress);
      blend = Math.max(blend, Math.sin(t * Math.PI) * 0.82);
    } else if (this.queue.length > 0) {
      blend = Math.max(blend, 0.22);
    }
    return Math.min(1, blend);
  }
}
