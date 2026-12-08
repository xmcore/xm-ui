import * as THREE from 'three'

export function createBlackHoleDiskMaterial(brandHex = '#9333EA') {
  const brand = new THREE.Color(brandHex)
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uBrand: { value: new THREE.Vector3(brand.r, brand.g, brand.b) },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uBrand;
      varying vec2 vUv;
      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }
      void main() {
        vec2 uv = vUv - 0.5;
        float r = length(uv);
        if (r > 0.5) discard;
        float a = atan(uv.y, uv.x);
        vec2 cell = uv * 110.0;
        vec2 id = floor(cell);
        vec2 f = fract(cell) - 0.5;
        float h = hash(id);
        vec2 o = vec2(hash(id + 1.7), hash(id + 8.2)) - 0.5;
        float star = smoothstep(0.045, 0.0, length(f - o * 0.55)) * step(0.9, h);
        vec3 bg = mix(vec3(0.04, 0.02, 0.08), vec3(0.12, 0.05, 0.18), r * 1.6);
        bg += star * vec3(0.95, 0.96, 1.0) * (0.45 + 0.55 * hash(id + 3.1));
        if (r < 0.108) {
          gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
          return;
        }
        float swirl = sin(a * 7.0 - uTime * 1.8 + r * 18.0) * 0.5 + 0.5;
        float band = smoothstep(0.42, 0.14, r) * smoothstep(0.08, 0.13, r);
        vec3 magenta = mix(uBrand, vec3(1.0, 0.45, 0.95), 0.35);
        vec3 cyan = vec3(0.45, 0.82, 1.0);
        vec3 disk = mix(magenta, cyan, smoothstep(-0.2, 0.35, uv.x));
        disk *= band * (0.55 + swirl * 0.65);
        float flare = exp(-pow((uv.x + 0.26) / 0.11, 2.0)) * exp(-pow(uv.y / 0.09, 2.0));
        vec3 col = bg + disk + vec3(1.0, 0.7, 1.0) * flare * 0.55;
        float alpha = smoothstep(0.5, 0.46, r);
        gl_FragColor = vec4(col, alpha);
      }
    `,
  })
}
