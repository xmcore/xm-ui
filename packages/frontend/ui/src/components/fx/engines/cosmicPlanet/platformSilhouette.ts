/**
 * 流光画卷 - 太空站观景阳台与人物剪影模型 (横向全屏铺满 + 镜面星球倒影)
 * 单文件严格遵守 < 300 行规范
 */
import * as THREE from 'three';
import { PlatformAnchor } from './types';

export class PlatformSilhouetteManager {
  public group: THREE.Group;
  private deckMesh: THREE.Mesh | null = null;
  private personMesh: THREE.Mesh | null = null;
  private personReflection: THREE.Mesh | null = null;
  private planetReflectionMesh: THREE.Mesh | null = null;
  private reflectionMat!: THREE.MeshBasicMaterial;

  constructor() {
    this.group = new THREE.Group();
    // 观景阳台立于前景，renderOrder 确保始终在浩瀚星球前方，放大不被遮挡
    this.group.renderOrder = 100;
    this.buildPlatformAndCharacter();
  }

  private buildPlatformAndCharacter() {
    // 1. 太空站光滑合金/镜面水景观景甲板 (横向 60 单位彻底铺满视野，去除任何边框线条)
    const deckGeo = new THREE.PlaneGeometry(80, 14);
    const deckMat = new THREE.MeshBasicMaterial({
      color: 0x060a14,
      depthWrite: true,
      depthTest: true,
    });
    this.deckMesh = new THREE.Mesh(deckGeo, deckMat);
    this.deckMesh.rotation.x = -Math.PI / 2.35; // ��б�װ������۲��ӽ�
    this.deckMesh.position.set(0, -2.65, -2.5);
    this.deckMesh.renderOrder = 90;
    this.group.add(this.deckMesh);

    // 2. 平台表面星球真实镜面倒影 (Planet Mirror Reflection)
    const reflCanvas = document.createElement('canvas');
    reflCanvas.width = 256;
    reflCanvas.height = 256;
    const rCtx = reflCanvas.getContext('2d')!;
    const grad = rCtx.createRadialGradient(128, 128, 0, 128, 128, 128);
    grad.addColorStop(0, 'rgba(56, 189, 248, 0.45)');
    grad.addColorStop(0.4, 'rgba(30, 58, 138, 0.25)');
    grad.addColorStop(0.8, 'rgba(15, 23, 42, 0.08)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    rCtx.fillStyle = grad;
    rCtx.fillRect(0, 0, 256, 256);

    const reflTex = new THREE.CanvasTexture(reflCanvas);
    const reflGeo = new THREE.PlaneGeometry(16, 6);
    this.reflectionMat = new THREE.MeshBasicMaterial({
      map: reflTex,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      depthTest: true,
    });
    this.planetReflectionMesh = new THREE.Mesh(reflGeo, this.reflectionMat);
    this.planetReflectionMesh.rotation.x = -Math.PI / 2.35;
    this.planetReflectionMesh.position.set(0, -2.48, -2.8);
    this.group.add(this.planetReflectionMesh);

    // 3. 伫立的渺小少女开拓者剪影
    const personCanvas = document.createElement('canvas');
    personCanvas.width = 128;
    personCanvas.height = 256;
    const pCtx = personCanvas.getContext('2d')!;

    pCtx.clearRect(0, 0, 128, 256);
    pCtx.fillStyle = '#05070c'; // 纯粹冷黑剪影

    // 头部与发丝轮廓
    pCtx.beginPath();
    pCtx.arc(64, 45, 13, 0, Math.PI * 2);
    pCtx.fill();

    // 双角发饰
    pCtx.beginPath();
    pCtx.moveTo(54, 38); pCtx.lineTo(50, 24); pCtx.lineTo(58, 35); pCtx.fill();
    pCtx.beginPath();
    pCtx.moveTo(74, 38); pCtx.lineTo(78, 24); pCtx.lineTo(70, 35); pCtx.fill();

    // 飘逸长发披散
    pCtx.beginPath();
    pCtx.moveTo(52, 45);
    pCtx.quadraticCurveTo(46, 75, 52, 105);
    pCtx.lineTo(76, 105);
    pCtx.quadraticCurveTo(82, 75, 76, 45);
    pCtx.closePath();
    pCtx.fill();

    // 身躯与外套
    pCtx.beginPath();
    pCtx.moveTo(56, 60); pCtx.lineTo(72, 60); pCtx.lineTo(76, 125); pCtx.lineTo(52, 125);
    pCtx.closePath();
    pCtx.fill();

    // 腿部剪影
    pCtx.fillRect(56, 125, 5, 85);
    pCtx.fillRect(67, 125, 5, 85);

    // 微弱蓝色边缘轮廓光
    pCtx.strokeStyle = 'rgba(147, 197, 253, 0.4)';
    pCtx.lineWidth = 2;
    pCtx.stroke();

    const personTex = new THREE.CanvasTexture(personCanvas);
    const personGeo = new THREE.PlaneGeometry(0.55, 1.1);
    const personMat = new THREE.MeshBasicMaterial({
      map: personTex,
      transparent: true,
      depthWrite: false,
    });

    this.personMesh = new THREE.Mesh(personGeo, personMat);
    this.personMesh.position.set(0, -1.35, -3.2);
    this.personMesh.renderOrder = 95;
    this.group.add(this.personMesh);

    // 4. 地面人物金属倒影
    const reflectGeo = new THREE.PlaneGeometry(0.55, 1.0);
    const reflectMat = new THREE.MeshBasicMaterial({
      map: personTex,
      transparent: true,
      opacity: 0.25,
      depthWrite: false,
    });
    this.personReflection = new THREE.Mesh(reflectGeo, reflectMat);
    this.personReflection.scale.y = -0.7; // 垂直镜像倒影
    this.personReflection.rotation.x = -Math.PI / 2.35;
    this.personReflection.position.set(0, -1.95, -3.0);
    this.personReflection.renderOrder = 92;
    this.group.add(this.personReflection);
  }

  /** 动态更新平台反射星球的倒影色泽与强度 */
  public updatePlanetReflection(tintColorHex: number, scaleRatio: number) {
    if (!this.planetReflectionMesh || !this.reflectionMat) return;
    this.reflectionMat.color.setHex(tintColorHex);
    const s = Math.max(0.6, scaleRatio * 0.85);
    this.planetReflectionMesh.scale.set(s, s, 1);
  }

  public setVisible(visible: boolean) {
    this.group.visible = visible;
  }

  public getAnchor(w: number, h: number): PlatformAnchor {
    return {
      x: w * 0.5,
      y: h * 0.82,
      width: w * 1.0,
      height: h * 0.25,
      surfaceY: h * 0.82,
      normX: 0.5,
      normSurfaceY: 0.82,
      dpr: window.devicePixelRatio || 1,
      ready: true,
    };
  }
}
