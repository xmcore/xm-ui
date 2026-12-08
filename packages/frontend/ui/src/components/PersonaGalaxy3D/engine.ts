/**
 * @file engine.ts
 * @description PersonaGalaxy3D 核心商业 3D 全息画像渲染引擎
 * 遵循单文件 ≤ 300 行死锁红线规范。
 */

import type { GalaxyDimensionItem, OrbitNode3D, PersonaGalaxyData } from './types';
import { drawRadarFloor, drawSatellite, drawCoreBadge } from './drawer';
import {
  calculateRingLayout,
  drawOuterRingTrack,
  drawRingCapsule,
  drawConnectingLaser,
  type RingCapsuleLayout,
} from './ringDrawer';

export class Galaxy3DEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private data: PersonaGalaxyData | null = null;
  private nodes: OrbitNode3D[] = [];
  private animId: number = 0;

  public rotX: number = 0.42;
  public rotY: number = 0;
  private velX: number = 0;
  private velY: number = 0.003;
  public zoom: number = 1.0;

  public isDragging: boolean = false;
  private lastMouseX: number = 0;
  private lastMouseY: number = 0;
  public hoveredKey: string | null = null;
  public selectedKey: string | null = null;
  public isDark: boolean = false;
  private photons: Array<{ t: number; speed: number; nodeIndex: number }> = [];

  private ringCapsules: RingCapsuleLayout[] = [];
  private ringRx: number = 220;
  private ringRy: number = 190;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.photons = Array.from({ length: 36 }, (_, i) => ({
      t: Math.random(),
      speed: 0.006 + Math.random() * 0.008,
      nodeIndex: i % 6,
    }));
  }

  public setData(data: PersonaGalaxyData | null) {
    this.data = data;
    const dims = data?.dimensions || [];
    this.nodes = dims.map((item, i) => ({
      item,
      angle: (i / Math.max(1, dims.length)) * Math.PI * 2,
      radius: 125 + (i % 2) * 15,
      speed: 0.0035 + (i % 3) * 0.0008,
      x: 0, y: 0, z: 0, screenX: 0, screenY: 0,
      scale: 1, alpha: 1, hovered: false,
    }));
  }

  public start() {
    if (this.animId) return;
    const loop = () => {
      this.update();
      this.render();
      this.animId = requestAnimationFrame(loop);
    };
    this.animId = requestAnimationFrame(loop);
  }

  public stop() {
    if (this.animId) {
      cancelAnimationFrame(this.animId);
      this.animId = 0;
    }
  }

  public project(x: number, y: number, z: number, cx: number, cy: number, fov: number) {
    const [cosX, sinX, cosY, sinY] = [Math.cos(this.rotX), Math.sin(this.rotX), Math.cos(this.rotY), Math.sin(this.rotY)];
    const x1 = x * cosY - z * sinY;
    const z1 = x * sinY + z * cosY;
    const y2 = y * cosX - z1 * sinX;
    const z2 = y * sinX + z1 * cosX;
    const scale = fov / (450 + z2);
    return { sx: cx + x1 * scale, sy: cy + y2 * scale, scale, z: z2 };
  }

  private update() {
    if (!this.isDragging) {
      this.rotY += this.velY;
      this.velX *= 0.95;
      this.rotX = Math.max(-0.9, Math.min(0.9, this.rotX + this.velX));
    }
    const [cx, cy] = [this.canvas.width / 2, this.canvas.height / 2];
    const fov = 340 * this.zoom;

    // 动态计算全息外环导航胶囊位置
    const dims = this.data?.dimensions || [];
    const layout = calculateRingLayout(cx, cy, dims);
    this.ringRx = layout.rx;
    this.ringRy = layout.ry;
    this.ringCapsules = layout.capsules;

    for (const node of this.nodes) {
      node.angle += node.speed;
      const rx = Math.cos(node.angle) * node.radius;
      const rz = Math.sin(node.angle) * node.radius;
      const ry = Math.sin(node.angle * 2) * 18 - 12;

      const p = this.project(rx, ry, rz, cx, cy, fov);
      node.x = rx; node.y = ry; node.z = p.z;
      node.screenX = p.sx; node.screenY = p.sy;
      node.scale = p.scale;
      node.alpha = Math.max(0.3, Math.min(1.0, (p.z + 200) / 380));
      node.hovered = this.hoveredKey === node.item.key;
    }

    for (const p of this.photons) {
      p.t = (p.t + p.speed) % 1;
    }
  }

  private render() {
    const { ctx, canvas, isDark } = this;
    const [w, h] = [canvas.width, canvas.height];
    ctx.clearRect(0, 0, w, h);
    const [cx, cy] = [w / 2, h / 2];
    const fov = 340 * this.zoom;
    const animTime = performance.now();

    // 1. 绘制科技感全息外环轨道背景（刻度罗盘、星环与动态旋转虚线）
    drawOuterRingTrack(ctx, cx, cy, this.ringRx, this.ringRy, isDark, animTime);

    // 2. 绘制底面 3D 商业能力六维雷达盘与多边形投影
    drawRadarFloor(ctx, this.data, isDark, (x, y, z) => this.project(x, y, z, cx, cy, fov), cx, cy);

    // 3. 绘制外环卡片与内部 3D 卫星之间的动态能量激光引线
    for (const cap of this.ringCapsules) {
      const isSelected = this.selectedKey === cap.key;
      const isHovered = this.hoveredKey === cap.key;
      if (isSelected || isHovered) {
        const targetNode = this.nodes.find((n) => n.item.key === cap.key);
        if (targetNode) {
          drawConnectingLaser(ctx, cap, targetNode, cap.item.color || '#6366f1', isDark, isSelected, animTime);
        }
      }
    }

    // 4. 绘制各维度 3D 空间节点（根据 Z 深度排序，形成前后遮挡透视关系）
    const sorted = [...this.nodes].sort((a, b) => a.z - b.z);
    for (const node of sorted) {
      if (node.z < 0) {
        drawSatellite(ctx, node, cx, cy, isDark, this.selectedKey === node.item.key, this.photons, this.nodes);
      }
    }
    drawCoreBadge(ctx, this.data, cx, cy, this.zoom, isDark);
    for (const node of sorted) {
      if (node.z >= 0) {
        drawSatellite(ctx, node, cx, cy, isDark, this.selectedKey === node.item.key, this.photons, this.nodes);
      }
    }

    // 5. 绘制外环多维交互卡片（置于最顶层，晶莹高通透琉璃微光）
    for (const cap of this.ringCapsules) {
      const isSelected = this.selectedKey === cap.key;
      const isHovered = this.hoveredKey === cap.key;
      drawRingCapsule(ctx, cap, isHovered, isSelected, isDark, animTime);
    }
  }

  public handleMouseDown(e: MouseEvent) {
    this.isDragging = true;
    this.lastMouseX = e.clientX;
    this.lastMouseY = e.clientY;
  }

  public handleMouseMove(e: MouseEvent, rect: DOMRect) {
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    if (this.isDragging) {
      this.rotY += (e.clientX - this.lastMouseX) * 0.008;
      this.velX = (e.clientY - this.lastMouseY) * 0.008;
      this.rotX = Math.max(-0.9, Math.min(0.9, this.rotX + this.velX));
      this.lastMouseX = e.clientX;
      this.lastMouseY = e.clientY;
      return;
    }

    // 优先检测是否悬浮在外环交互胶囊卡片上
    const hitRing = this.ringCapsules.find(
      (c) => Math.abs(mouseX - c.x) <= c.w / 2 && Math.abs(mouseY - c.y) <= c.h / 2
    );
    if (hitRing) {
      this.hoveredKey = hitRing.key;
      this.canvas.style.cursor = 'pointer';
      return;
    }

    // 检测是否悬浮在 3D 卫星节点上
    const hit = this.nodes.find((n) => Math.hypot(mouseX - n.screenX, mouseY - n.screenY) <= (24 + (n.item.score / 100) * 8) * n.scale);
    this.hoveredKey = hit ? hit.item.key : null;
    this.canvas.style.cursor = hit ? 'pointer' : this.isDragging ? 'grabbing' : 'grab';
  }

  public handleMouseUp() {
    this.isDragging = false;
  }

  public handleWheel(e: WheelEvent) {
    e.preventDefault();
    this.zoom = Math.max(0.65, Math.min(1.8, this.zoom + (e.deltaY < 0 ? 0.08 : -0.08)));
  }

  public handleClick(e: MouseEvent, rect: DOMRect): GalaxyDimensionItem | null {
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    // 优先响应外环交互卡片点击
    const hitRing = this.ringCapsules.find(
      (c) => Math.abs(mouseX - c.x) <= c.w / 2 && Math.abs(mouseY - c.y) <= c.h / 2
    );
    if (hitRing) {
      this.selectedKey = hitRing.key;
      return hitRing.item;
    }

    // 响应内部 3D 星球节点点击
    const hit = this.nodes.find((n) => Math.hypot(mouseX - n.screenX, mouseY - n.screenY) <= (24 + (n.item.score / 100) * 8) * n.scale);
    if (hit) {
      this.selectedKey = hit.item.key;
      return hit.item;
    }
    return null;
  }

  public resetView() {
    this.rotX = 0.42;
    this.rotY = 0;
    this.zoom = 1.0;
  }
}
