/**
 * 千里眼：黑曜晶瞳 + 浑天金环。整眼追随指针 + 虹膜内瞳孔微动，环转速随画质；已接通时瞳孔贴远端画面。
 */
import * as THREE from 'three'
import { damp, disposeObject, makeGlowSprite } from './common'
import { EYE_VISUAL_SPEC } from '../eyeVisualSpec'
import { QUALITY_ORDER, type RemoteQualityLevel } from '../types'

const S = EYE_VISUAL_SPEC

const IRIS_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform vec3 uBrand;
  uniform float uSharp;
  uniform vec2 uCatch;
  float specBlob(vec2 p, vec2 ctr, float sharp, float amp){
    return amp * exp(-dot(p - ctr, p - ctr) * sharp);
  }
  void main(){
    vec2 c = vUv - 0.5;
    float r = length(c) * 2.0;
    if (r > 1.0) discard;
    float a = atan(c.y, c.x);
    float fibers = 0.5 + 0.5 * sin(a * 48.0 + sin(r * 20.0 - uTime * 0.6));
    fibers = pow(fibers, mix(1.2, 4.0, uSharp));
    float ring = 0.5 + 0.5 * sin(r * 26.0 - uTime * 0.8);
    float depth = mix(0.45, 1.0, smoothstep(0.0, 0.55, r));
    vec3 col = uBrand * (0.32 + 0.68 * fibers) * (0.58 + 0.5 * ring) * depth;
    col += uBrand * pow(max(1.0 - r, 0.0), 2.8) * 0.65;
    float limbal = smoothstep(0.7, 0.96, r);
    col *= mix(1.0, 0.38, limbal);
    vec2 k = vec2(uCatch.x * 0.5, uCatch.y * 0.5);
    vec2 h1 = k + vec2(0.16, 0.18) + uCatch * vec2(0.22, 0.18);
    vec2 h2 = k + vec2(-0.07, 0.11) + uCatch * vec2(-0.14, 0.12);
    col += vec3(1.0, 0.97, 1.0) * specBlob(c, h1, 95.0, 0.48);
    col += vec3(0.9, 0.94, 1.0) * specBlob(c, h2, 200.0, 0.16);
    float wet = specBlob(c, vec2(0.0), 12.0, 0.06) * (1.0 - r * 0.35);
    col += vec3(0.75, 0.8, 0.95) * wet;
    float edge = smoothstep(1.0, 0.82, r);
    gl_FragColor = vec4(col, edge);
  }
`

const PUPIL_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform vec2 uCatch;
  void main(){
    vec2 c = vUv - 0.5;
    float r = length(c) * 2.0;
    if (r > 1.0) discard;
    vec3 col = vec3(0.006, 0.005, 0.012);
    col += vec3(0.035, 0.025, 0.05) * pow(r, 2.2);
    col += vec3(0.02) * (1.0 - r);
    vec2 k = vec2(uCatch.x * 0.55, uCatch.y * 0.55);
    vec2 hl = k + vec2(0.11, 0.13) + uCatch * vec2(0.08, 0.1);
    col += vec3(0.72, 0.76, 0.92) * exp(-dot(c - hl, c - hl) * 130.0) * 0.32;
    vec2 hl2 = k + vec2(-0.06, 0.05) + uCatch * vec2(-0.12, 0.08);
    col += vec3(0.45, 0.5, 0.65) * exp(-dot(c - hl2, c - hl2) * 260.0) * 0.12;
    gl_FragColor = vec4(col, 1.0);
  }
`

export class EyePart {
  readonly root = new THREE.Group()
  readonly hit: THREE.Object3D[]
  private iris: THREE.ShaderMaterial
  private pupil: THREE.Mesh
  private pupilMat: THREE.MeshBasicMaterial
  private idlePupilMat: THREE.ShaderMaterial
  private catch = new THREE.Vector2(0, 0)
  /** 场景主 catch（不随眼球旋转，高光才随指针/视角滑动） */
  private catchLight: THREE.PointLight
  private catchLightAttached = false
  private catchLightPos = new THREE.Vector3()
  private eyeWorld = new THREE.Vector3()
  private camRight = new THREE.Vector3()
  private camUp = new THREE.Vector3()
  private camFwd = new THREE.Vector3()
  private rings: THREE.Group
  private pupilGroup = new THREE.Group()
  private videoTex: THREE.VideoTexture | null = null
  private ringSpeed = 0.4
  private highlight = 0
  /** 眼球整体追随指针的转角上限（弧度） */
  private gazeYaw = 0
  private gazePitch = 0

  constructor(brand: THREE.Color) {
    this.root.position.set(0, 0.4, 0)

    const globe = new THREE.Mesh(
      new THREE.SphereGeometry(S.globe.radius, 48, 48),
      new THREE.MeshPhysicalMaterial({
        color: S.globe.color,
        metalness: S.globe.metalness,
        roughness: S.globe.roughness,
        envMapIntensity: S.globe.envMapIntensity,
        clearcoat: S.globe.clearcoat,
        clearcoatRoughness: S.globe.clearcoatRoughness,
      }),
    )
    this.root.add(globe)
    this.hit = [globe]

    const cornea = new THREE.Mesh(
      new THREE.SphereGeometry(S.globe.radius * S.cornea.scale, 56, 56),
      new THREE.MeshPhysicalMaterial({
        color: 0xf8f4ff,
        metalness: 0,
        roughness: 0.06,
        transmission: S.cornea.transmission,
        thickness: S.cornea.thickness,
        ior: S.cornea.ior,
        transparent: true,
        depthWrite: false,
        clearcoat: 1,
        clearcoatRoughness: 0.035,
      }),
    )
    this.root.add(cornea)

    const vtx = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);} '
    const catchUni = { value: this.catch }
    this.catchLight = new THREE.PointLight(0xf5f0ff, 0.72, 18)
    this.catchLight.position.set(1.6, 1.4, 3.2)
    // 虹膜
    this.iris = new THREE.ShaderMaterial({
      fragmentShader: IRIS_FRAG,
      vertexShader: vtx,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uBrand: { value: brand.clone() },
        uSharp: { value: S.iris.sharpDefault },
        uCatch: catchUni,
      },
    })
    const irisMesh = new THREE.Mesh(new THREE.CircleGeometry(S.iris.radius, 64), this.iris)
    irisMesh.position.z = 0.02
    this.pupilGroup.add(irisMesh)

    this.idlePupilMat = new THREE.ShaderMaterial({
      fragmentShader: PUPIL_FRAG,
      vertexShader: vtx,
      uniforms: { uCatch: catchUni },
    })
    this.pupilMat = new THREE.MeshBasicMaterial({ color: 0x000000 })
    this.pupil = new THREE.Mesh(new THREE.CircleGeometry(S.iris.pupilRadius, 48), this.idlePupilMat)
    this.pupil.position.z = 0.05
    this.pupilGroup.add(this.pupil)

    this.pupilGroup.position.set(0, 0, S.globe.radius * 0.976)
    this.root.add(this.pupilGroup)

    this.rings = new THREE.Group()
    this.root.add(this.rings)
    this.root.add(makeGlowSprite(brand, S.glow.scale, S.glow.opacity))
  }

  /** 主光必须挂在 scene 上，避免随眼球 rotation 同步旋转导致 sclera 高光“粘死在眼球上” */
  attachCatchLight(scene: THREE.Scene): void {
    if (this.catchLightAttached) return
    scene.add(this.catchLight)
    this.catchLightAttached = true
  }

  setBrand(color: THREE.Color): void {
    this.iris.uniforms.uBrand.value = color
    this.rings.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial
      if (m && m.emissive) m.emissive = color
    })
  }

  setStream(stream: MediaStream | null): void {
    if (!stream) {
      if (this.videoTex) { this.videoTex.dispose(); this.videoTex = null }
      this.pupil.material = this.idlePupilMat
      this.pupilMat.map = null
      return
    }
    this.pupil.material = this.pupilMat
    const video = document.createElement('video')
    video.srcObject = stream
    video.muted = true
    video.playsInline = true
    video.play().catch(() => {})
    this.videoTex = new THREE.VideoTexture(video)
    this.videoTex.colorSpace = THREE.SRGBColorSpace
    this.pupilMat.map = this.videoTex
    this.pupilMat.color = new THREE.Color(0xffffff)
    this.pupilMat.needsUpdate = true
  }

  setHighlight(on: boolean): void {
    this.highlight = on ? 1 : 0
  }

  /** Logo 烘焙：隐藏浑天金环，仅保留眼球本体 */
  setRingsVisible(visible: boolean): void {
    this.rings.visible = visible
  }

  setQuality(q: RemoteQualityLevel): void {
    const idx = Math.max(0, QUALITY_ORDER.indexOf(q))
    this.ringSpeed = 0.3 + idx * 0.35
    this.iris.uniforms.uSharp.value = 0.2 + idx * 0.26
    const scale = q === 'lossless' ? 0.52 : 0.4 + idx * 0.03
    this.pupil.scale.setScalar(scale / 0.4)
  }

  /** pointer: 归一化舞台坐标 (-1..1)；整颗眼球追随指针，瞳孔在虹膜内再做微量偏移 */
  update(dt: number, time: number, pointer: { x: number; y: number }, dim: number, camera?: THREE.Camera, holdScale = false): void {
    this.iris.uniforms.uTime.value = time
    this.rings.rotation.y += dt * this.ringSpeed
    this.rings.rotation.z += dt * this.ringSpeed * 0.4

    const maxYaw = 0.48
    const maxPitch = 0.36
    const targetYaw = pointer.x * maxYaw
    const targetPitch = -pointer.y * maxPitch
    this.gazeYaw = damp(this.gazeYaw, targetYaw, 7.5, dt)
    this.gazePitch = damp(this.gazePitch, targetPitch, 7.5, dt)
    this.root.rotation.y = this.gazeYaw
    this.root.rotation.x = this.gazePitch

    const tx = pointer.x * 0.07
    const ty = pointer.y * 0.055
    this.pupil.position.x = damp(this.pupil.position.x, tx, 11, dt)
    this.pupil.position.y = damp(this.pupil.position.y, ty, 11, dt)
    const gazeParallaxX = -this.gazeYaw * 0.55
    const gazeParallaxY = -this.gazePitch * 0.45
    const cx = damp(this.catch.x, pointer.x * 0.42 + gazeParallaxX, 14, dt)
    const cy = damp(this.catch.y, pointer.y * 0.36 + gazeParallaxY, 14, dt)
    this.catch.set(cx, cy)

    this.root.getWorldPosition(this.eyeWorld)
    if (camera) {
      camera.getWorldDirection(this.camFwd)
      this.camRight.set(1, 0, 0).applyQuaternion(camera.quaternion)
      this.camUp.set(0, 1, 0).applyQuaternion(camera.quaternion)
      this.catchLightPos
        .copy(this.eyeWorld)
        .addScaledVector(this.camRight, pointer.x * 2.4 + 1.6)
        .addScaledVector(this.camUp, pointer.y * 1.8 + 2.1)
        .addScaledVector(this.camFwd, -2.8)
      this.catchLight.position.lerp(this.catchLightPos, 1 - Math.exp(-10 * dt))
      const intensity = 0.55 + Math.hypot(pointer.x, pointer.y) * 0.22 + this.highlight * 0.2
      this.catchLight.intensity = damp(this.catchLight.intensity, intensity, 8, dt)
    }
    const base = dim * 0.5 + 0.5
    const target = holdScale ? 1 : base + this.highlight * 0.25
    const s = damp(this.root.scale.x, target, 6, dt)
    this.root.scale.setScalar(s)
  }

  /** 粒子激光发射原点（瞳孔世界坐标） */
  getLaserOrigin(out: THREE.Vector3): void {
    this.pupil.getWorldPosition(out)
  }

  get focusPosition(): THREE.Vector3 {
    return this.root.position.clone().add(new THREE.Vector3(0, 0, 1.2))
  }

  dispose(): void {
    if (this.videoTex) this.videoTex.dispose()
    this.catchLight.removeFromParent()
    disposeObject(this.root)
  }
}
