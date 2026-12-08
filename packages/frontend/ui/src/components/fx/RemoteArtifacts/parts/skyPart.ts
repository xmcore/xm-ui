/**
 * 天幕：内壁星云穹顶（fbm 着色器）+ 星点场，为三法宝提供深空背景。
 */
import * as THREE from 'three'
import { disposeObject, parseHexColor } from './common'

const NEBULA_VERT = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const NEBULA_FRAG = /* glsl */ `
  precision highp float;
  varying vec3 vDir;
  uniform float uTime;
  uniform vec3 uBrand;
  uniform float uEnergy;

  float hash(vec3 p){ p = fract(p*0.3183099+0.1); p*=17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
  float noise(vec3 x){
    vec3 i=floor(x); vec3 f=fract(x); f=f*f*(3.0-2.0*f);
    return mix(mix(mix(hash(i+vec3(0,0,0)),hash(i+vec3(1,0,0)),f.x),
                   mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
               mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),
                   mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);
  }
  float fbm(vec3 p){
    float v=0.0; float a=0.5;
    for(int i=0;i<5;i++){ v+=a*noise(p); p*=2.02; a*=0.5; }
    return v;
  }
  void main(){
    vec3 d = normalize(vDir);
    float t = uTime*0.015;
    float clouds = fbm(d*2.6 + vec3(t, t*0.5, 0.0));
    clouds = pow(clamp(clouds,0.0,1.0), 2.2);
    vec3 deep = vec3(0.012, 0.012, 0.018);
    vec3 mid = mix(deep, uBrand * 0.22, 0.35);
    vec3 col = mix(deep, mid, clouds * 0.45);
    col += uBrand * clouds * clouds * (0.04 + 0.05 * uEnergy);
    col *= 0.55 + 0.2 * smoothstep(-0.4, 0.6, d.y);
    gl_FragColor = vec4(col, 1.0);
  }
`

export class SkyPart {
  readonly root = new THREE.Group()
  private mat: THREE.ShaderMaterial
  private stars: THREE.Points

  constructor(brand: THREE.Color) {
    this.mat = new THREE.ShaderMaterial({
      vertexShader: NEBULA_VERT,
      fragmentShader: NEBULA_FRAG,
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uBrand: { value: brand.clone() },
        uEnergy: { value: 0.2 },
      },
    })
    const dome = new THREE.Mesh(new THREE.SphereGeometry(60, 48, 32), this.mat)
    this.root.add(dome)

    this.stars = this.buildStars()
    this.root.add(this.stars)
  }

  private buildStars(): THREE.Points {
    const count = 320
    const pos = new Float32Array(count * 3)
    const size = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      const r = 42 + Math.random() * 12
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      pos[i * 3 + 1] = r * Math.cos(phi)
      pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta)
      size[i] = 0.08 + Math.random() * 0.22
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1))
    const mat = new THREE.PointsMaterial({
      color: 0xc8ceda,
      size: 0.08,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    return new THREE.Points(geo, mat)
  }

  update(time: number, energy: number): void {
    this.mat.uniforms.uTime.value = time
    this.mat.uniforms.uEnergy.value = energy
    this.stars.rotation.y = time * 0.002
  }

  setBrand(hex: string): void {
    this.mat.uniforms.uBrand.value = parseHexColor(hex)
  }

  dispose(): void {
    disposeObject(this.root)
  }
}
