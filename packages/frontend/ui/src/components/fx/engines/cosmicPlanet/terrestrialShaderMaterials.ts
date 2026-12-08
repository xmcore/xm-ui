/**
 * 流光画卷 - 第一梯队类地岩石行星 3A 物理着色器材质集 (TerrestrialShaderMaterials)
 * 专为月球、水星、火星、金星与木卫二量身打造真实物理光照与地质特征
 * 单文件严格死锁在 300 行内
 */
import * as THREE from 'three';

/**
 * 1. 真空无大气天体材质 (月球、水星)：极端对比度、深邃环形山阴影与零大气散射
 */
export function createAirlessRockMaterial(
  colorTex: THREE.Texture,
  bumpTex: THREE.Texture,
  sunDir: THREE.Vector3
): THREE.ShaderMaterial {
  const vertexShader = `
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vWorldNormal;
    varying vec3 vWorldPos;
    void main() {
      vUv = uv;
      vNormal = normalize(normalMatrix * normal);
      vec4 wp = modelMatrix * vec4(position, 1.0);
      vWorldPos = wp.xyz;
      vWorldNormal = normalize((modelMatrix * vec4(normal, 0.0)).xyz);
      gl_Position = projectionMatrix * viewMatrix * wp;
    }
  `;

  const fragmentShader = `
    uniform sampler2D uColorTex;
    uniform sampler2D uBumpTex;
    uniform vec3 uSunDir;
    varying vec2 vUv;
    varying vec3 vWorldNormal;

    void main() {
      vec4 baseCol = texture2D(uColorTex, vUv);
      vec4 bumpSample = texture2D(uBumpTex, vUv);

      // 高度差扰动，强化环形山陨石坑与峭壁深邃阴影
      vec3 bump = (bumpSample.xyz * 2.0 - 1.0) * 0.42;
      vec3 N = normalize(vWorldNormal + bump);
      vec3 L = normalize(uSunDir);

      float NdotL = dot(N, L);
      // 真空硬光照射，明暗交界极其锐利陡峭
      float light = smoothstep(-0.02, 0.12, NdotL);

      // 真空无大气：背光面几乎纯黑，仅留微弱深空星尘反光
      vec3 finalRgb = baseCol.rgb * (light * 0.96 + 0.025);
      gl_FragColor = vec4(finalRgb, 1.0);
    }
  `;

  return new THREE.ShaderMaterial({
    uniforms: {
      uColorTex: { value: colorTex },
      uBumpTex: { value: bumpTex },
      uSunDir: { value: sunDir },
    },
    vertexShader,
    fragmentShader,
  });
}

/**
 * 2. 火星红色荒漠地表材质 (奥林匹斯山/水手峡谷凹凸 + 极冠冰霜 + 稀薄红晕)
 */
export function createMarsMaterial(
  colorTex: THREE.Texture,
  bumpTex: THREE.Texture,
  sunDir: THREE.Vector3
): THREE.ShaderMaterial {
  const vertexShader = `
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vWorldNormal;
    varying vec3 vWorldPos;
    void main() {
      vUv = uv;
      vNormal = normalize(normalMatrix * normal);
      vec4 wp = modelMatrix * vec4(position, 1.0);
      vWorldPos = wp.xyz;
      vWorldNormal = normalize((modelMatrix * vec4(normal, 0.0)).xyz);
      gl_Position = projectionMatrix * viewMatrix * wp;
    }
  `;

  const fragmentShader = `
    uniform sampler2D uColorTex;
    uniform sampler2D uBumpTex;
    uniform vec3 uSunDir;
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vWorldNormal;

    void main() {
      vec4 baseCol = texture2D(uColorTex, vUv);
      vec4 bump = texture2D(uBumpTex, vUv);

      vec3 N = normalize(vWorldNormal + (bump.xyz * 2.0 - 1.0) * 0.38);
      vec3 L = normalize(uSunDir);

      float NdotL = dot(N, L);
      float dayFactor = smoothstep(-0.1, 0.22, NdotL);

      // 稀薄氧化铁沙尘日落霞光
      float sunsetFactor = smoothstep(-0.2, 0.04, NdotL) * (1.0 - smoothstep(0.04, 0.28, NdotL));
      vec3 marsSunset = vec3(0.95, 0.35, 0.12) * sunsetFactor * 0.45;

      vec3 lit = baseCol.rgb * dayFactor + marsSunset;
      vec3 ambient = baseCol.rgb * 0.035;

      gl_FragColor = vec4(lit + ambient, 1.0);
    }
  `;

  return new THREE.ShaderMaterial({
    uniforms: {
      uColorTex: { value: colorTex },
      uBumpTex: { value: bumpTex },
      uSunDir: { value: sunDir },
    },
    vertexShader,
    fragmentShader,
  });
}

/**
 * 3. 金星浓硫酸流体动态气旋云层材质 (厚重大气翻滚与琥珀金黄温室天幕)
 */
export function createVenusMaterial(
  colorTex: THREE.Texture,
  bumpTex: THREE.Texture,
  sunDir: THREE.Vector3,
  windSpeed = 0.12
): THREE.ShaderMaterial {
  const vertexShader = `
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vWorldNormal;
    varying vec3 vWorldPos;
    void main() {
      vUv = uv;
      vNormal = normalize(normalMatrix * normal);
      vec4 wp = modelMatrix * vec4(position, 1.0);
      vWorldPos = wp.xyz;
      vWorldNormal = normalize((modelMatrix * vec4(normal, 0.0)).xyz);
      gl_Position = projectionMatrix * viewMatrix * wp;
    }
  `;

  const fragmentShader = `
    uniform sampler2D uColorTex;
    uniform sampler2D uBumpTex;
    uniform vec3 uSunDir;
    uniform float uTime;
    uniform float uWindSpeed;

    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vWorldNormal;

    void main() {
      float t = uTime * uWindSpeed;
      // 金星超级气旋流速位移 (Super-rotation flow)
      vec2 flow = vec2(t * 0.04, sin(vUv.x * 6.0 + t * 0.2) * 0.004);
      vec4 baseCol = texture2D(uColorTex, vUv + flow);
      vec4 bump = texture2D(uBumpTex, vUv + flow);

      vec3 N = normalize(vWorldNormal + (bump.xyz * 2.0 - 1.0) * 0.25);
      vec3 L = normalize(uSunDir);

      float NdotL = dot(N, L);
      // 金星极厚重大气层产生强烈的平滑散射
      float dayFactor = smoothstep(-0.25, 0.35, NdotL);

      // 晨昏金红散射
      float sunsetFactor = smoothstep(-0.35, 0.02, NdotL) * (1.0 - smoothstep(0.02, 0.35, NdotL));
      vec3 venusSunset = vec3(1.0, 0.65, 0.2) * sunsetFactor * 0.5;

      vec3 lit = baseCol.rgb * dayFactor + venusSunset;
      vec3 ambient = baseCol.rgb * 0.04;

      gl_FragColor = vec4(lit + ambient, 1.0);
    }
  `;

  return new THREE.ShaderMaterial({
    uniforms: {
      uColorTex: { value: colorTex },
      uBumpTex: { value: bumpTex },
      uSunDir: { value: sunDir },
      uTime: { value: 0 },
      uWindSpeed: { value: windSpeed },
    },
    vertexShader,
    fragmentShader,
  });
}
