/**
 * 隐身镜：车削金属镜框 + 物理玻璃。关闭时是一块有厚度的镜头；开启后镜面磨砂合帘。
 */
import * as THREE from 'three'
import { damp, disposeObject } from './common'

const VEIL_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform vec3 uBrand;
  uniform float uVeil;
  void main(){
    vec2 c = vUv - 0.5;
    float r = length(c) * 2.0;
    if (r > 1.0) discard;
    float n = fract(sin(dot(c, vec2(12.9898, 78.233))) * 43758.5453);
    vec3 frost = vec3(0.72, 0.76, 0.82) * (0.35 + 0.25 * n);
    float shutter = smoothstep(0.15, 0.9, uVeil);
    float slit = smoothstep(shutter, shutter + 0.05, abs(c.y) * 2.0);
    vec3 col = frost * mix(1.0, 0.25 + 0.75 * slit, uVeil);
    vec2 cur = 0.18 * vec2(sin(uTime * 0.4), sin(uTime * 0.55 + 1.1));
    float cd = length(c - cur);
    float ghost = smoothstep(0.02, 0.0, abs(cd - 0.05));
    col += uBrand * ghost * uVeil;
    float alpha = uVeil * 0.82 * smoothstep(1.0, 0.9, r);
    gl_FragColor = vec4(col, alpha);
  }
`

export class MirrorPart {
  readonly root = new THREE.Group()
  readonly hit: THREE.Object3D[]
  private veilMat: THREE.ShaderMaterial
  private frameMat: THREE.MeshPhysicalMaterial
  private veil = 0
  private highlight = 0

  constructor(brand: THREE.Color) {
    this.root.position.set(4.15, 0.32, 0.2)
    this.root.scale.setScalar(0.92)
    this.root.rotation.y = -0.22

    this.frameMat = new THREE.MeshPhysicalMaterial({
      color: 0xe4c27a,
      metalness: 1,
      roughness: 0.18,
      clearcoat: 0.65,
      clearcoatRoughness: 0.12,
      emissive: brand,
      emissiveIntensity: 0.04,
      envMapIntensity: 1.3,
    })
    const profile: THREE.Vector2[] = []
    for (let i = 0; i <= 18; i++) {
      const t = i / 18
      const y = (t - 0.5) * 0.16
      const bulge = Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.5) * 2, 2)))
      profile.push(new THREE.Vector2(0.96 + bulge * 0.07, y))
    }
    const bezel = new THREE.Mesh(new THREE.LatheGeometry(profile, 96), this.frameMat)
    bezel.rotation.x = Math.PI / 2
    const inner = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.012, 12, 96), this.frameMat)
    this.root.add(bezel, inner)

    const glass = new THREE.Mesh(
      new THREE.CircleGeometry(0.9, 80),
      new THREE.MeshPhysicalMaterial({
        color: 0xd5deea,
        metalness: 0,
        roughness: 0.04,
        transmission: 0.86,
        thickness: 0.35,
        ior: 1.5,
        transparent: true,
        clearcoat: 1,
        clearcoatRoughness: 0.04,
        envMapIntensity: 1.4,
      }),
    )
    glass.position.z = 0.02
    this.root.add(glass)

    this.veilMat = new THREE.ShaderMaterial({
      fragmentShader: VEIL_FRAG,
      vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);} ',
      transparent: true,
      depthWrite: false,
      uniforms: { uTime: { value: 0 }, uBrand: { value: brand.clone() }, uVeil: { value: 0 } },
    })
    const veil = new THREE.Mesh(new THREE.CircleGeometry(0.88, 64), this.veilMat)
    veil.position.z = 0.04
    this.root.add(veil)
    this.hit = [glass, bezel]
  }

  setBrand(color: THREE.Color): void {
    this.veilMat.uniforms.uBrand.value = color
    this.frameMat.emissive = color
  }

  setVeilActive(active: boolean): void {
    this.veil = active ? 1 : 0
  }

  setHighlight(on: boolean): void {
    this.highlight = on ? 1 : 0
  }

  update(dt: number, time: number): void {
    this.veilMat.uniforms.uTime.value = time
    this.veilMat.uniforms.uVeil.value = damp(this.veilMat.uniforms.uVeil.value, this.veil, 4, dt)
    this.frameMat.emissiveIntensity = damp(this.frameMat.emissiveIntensity, 0.04 + this.highlight * 0.1, 6, dt)
    this.root.rotation.y = damp(this.root.rotation.y, -0.22 + this.highlight * 0.14, 5, dt)
    const target = 0.92 + this.highlight * 0.06
    this.root.scale.setScalar(damp(this.root.scale.x, target, 6, dt))
  }

  get focusPosition(): THREE.Vector3 {
    return this.root.position.clone()
  }

  dispose(): void {
    disposeObject(this.root)
  }
}
