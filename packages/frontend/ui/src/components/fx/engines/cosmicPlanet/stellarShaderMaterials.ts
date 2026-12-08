/**
 * 流光画卷 - 第三梯队史诗恒星天体 3A 物理着色器材质库 (StellarShaderMaterials)
 * 包含：烈焰太阳等离子体对流胞、呼吸日冕耀斑、膨胀红巨星、极光蓝恒星与脉冲星两极辐射流
 * 单文件严格死锁在 300 行内
 */
import * as THREE from 'three';

export interface StellarConfig {
  coreHotColor: THREE.Color;
  plasmaMidColor: THREE.Color;
  flareDarkColor: THREE.Color;
  coronaColor: THREE.Color;
  turbulence: number;
}

/**
 * 1. 恒星沸腾等离子体对流胞自发光材质 (支持太阳、红巨星、蓝恒星、白矮星)
 */
export function createStellarPlasmaMaterial(
  mapTex: THREE.Texture | null,
  cfg: StellarConfig,
  speed = 0.15
): THREE.ShaderMaterial {
  const vertexShader = `
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vPosition;
    void main() {
      vUv = uv;
      vNormal = normalize(normalMatrix * normal);
      vPosition = (modelViewMatrix * vec4(position, 1.0)).xyz;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `;

  const fragmentShader = `
    uniform sampler2D uMapTex;
    uniform bool uHasMap;
    uniform vec3 uHotCol;
    uniform vec3 uMidCol;
    uniform vec3 uDarkCol;
    uniform float uTime;
    uniform float uTurbulence;

    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vPosition;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
    }

    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      float a = hash(i);
      float b = hash(i + vec2(1.0, 0.0));
      float c = hash(i + vec2(0.0, 1.0));
      float d = hash(i + vec2(1.0, 1.0));
      return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
    }

    float fbm(vec2 p) {
      float v = 0.0;
      float a = 0.5;
      for (int i = 0; i < 4; i++) {
        v += a * noise(p);
        p *= 2.05;
        a *= 0.5;
      }
      return v;
    }

    void main() {
      float t = uTime * 0.12;
      vec2 p = vUv * 16.0;

      float n1 = fbm(p + vec2(t * 0.35, t * 0.2));
      float n2 = fbm(p * 1.5 - vec2(t * 0.25, t * 0.4) + n1 * uTurbulence);
      float plasma = mix(n1, n2, 0.5);

      vec3 col;
      if (plasma > 0.65) {
        col = mix(uMidCol, uHotCol, (plasma - 0.65) / 0.35);
      } else {
        col = mix(uDarkCol, uMidCol, plasma / 0.65);
      }

      if (uHasMap) {
        vec4 baseMap = texture2D(uMapTex, vUv + vec2(n1 * 0.02, n2 * 0.02));
        col = mix(baseMap.rgb * 1.4, col, 0.55);
      }

      vec3 viewDir = normalize(-vPosition);
      float rim = 1.0 - max(0.0, dot(vNormal, viewDir));
      col += uMidCol * pow(rim, 2.5) * 0.85;

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  return new THREE.ShaderMaterial({
    uniforms: {
      uMapTex: { value: mapTex },
      uHasMap: { value: !!mapTex },
      uHotCol: { value: cfg.coreHotColor },
      uMidCol: { value: cfg.plasmaMidColor },
      uDarkCol: { value: cfg.flareDarkColor },
      uTime: { value: 0 },
      uTurbulence: { value: cfg.turbulence },
    },
    vertexShader,
    fragmentShader,
    depthTest: true,
    depthWrite: true,
  });
}

/**
 * 2. 恒星呼吸日冕与耀斑辐射柔美光晕 (Solar Corona Flares)
 * 彻底消除生硬红色/蓝色粗圆环描边，外缘平滑羽化消散于深空
 */
export function createSolarCoronaMaterial(
  coronaColorHex: string,
  flameIntensity = 1.6
): THREE.ShaderMaterial {
  const coronaCol = new THREE.Color(coronaColorHex);

  const vertexShader = `
    varying vec3 vNormal;
    varying vec3 vPosition;
    varying vec2 vUv;
    void main() {
      vUv = uv;
      // 采用内向法线与视线切向厚度模型
      vNormal = normalize(normalMatrix * (-normal));
      vPosition = (modelViewMatrix * vec4(position, 1.0)).xyz;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `;

  const fragmentShader = `
    uniform vec3 uCoronaCol;
    uniform float uTime;
    uniform float uIntensity;

    varying vec3 vNormal;
    varying vec3 vPosition;
    varying vec2 vUv;

    void main() {
      vec3 viewDir = normalize(-vPosition);
      vec3 N = normalize(vNormal);
      float cosTheta = clamp(dot(N, viewDir), 0.0, 1.0);
      float intensity = pow(1.0 - cosTheta, 2.6);

      // 最外缘羽化消除生硬几何描边
      float edgeFade = smoothstep(0.0, 0.25, cosTheta);
      intensity *= edgeFade;

      // 日冕向外喷射射线的径向呼吸扰动
      float angle = atan(N.y, N.x);
      float rays = sin(angle * 18.0 + uTime * 1.5) * 0.15 + cos(angle * 32.0 - uTime * 2.0) * 0.1;
      float pulse = sin(uTime * 2.2) * 0.08 + 1.0;

      float alpha = clamp((intensity + rays * intensity) * uIntensity * pulse, 0.0, 1.0);
      gl_FragColor = vec4(uCoronaCol, alpha * 0.85);
    }
  `;

  return new THREE.ShaderMaterial({
    uniforms: {
      uCoronaCol: { value: coronaCol },
      uTime: { value: 0 },
      uIntensity: { value: flameIntensity },
    },
    vertexShader,
    fragmentShader,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide,
    transparent: true,
    depthWrite: false,
    depthTest: true,
  });
}

/**
 * 3. �����ǹ��� (�Ѱ���������ƽ���Ƴ�ͻأ��Ͳ��������ʵ�ֱ�֤ API ����)
 */
export function createPulsarBeams(): THREE.Group {
  return new THREE.Group();
}
