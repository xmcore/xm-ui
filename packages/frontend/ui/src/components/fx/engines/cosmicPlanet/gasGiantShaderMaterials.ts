/**
 * 流光画卷 - 第二梯队气态巨行星 3A 物理着色器材质集 (GasGiantShaderMaterials)
 * 包含：木星大红斑逆向纬度剪切流、土星透光冰晶双面环、海王星与天王星冰巨星
 * 单文件严格死锁在 300 行内
 */
import * as THREE from 'three';

/**
 * 1. 木星真实纬度逆向剪切流与大红斑涡流材质
 */
export function createJupiterMaterial(
  mapTex: THREE.Texture,
  sunDir: THREE.Vector3,
  windSpeed = 0.08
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
    uniform sampler2D uMapTex;
    uniform vec3 uSunDir;
    uniform float uTime;
    uniform float uWindSpeed;

    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vWorldNormal;

    void main() {
      // 沿纬线（vUv.y）交替反转的流速风带（Zonal Jet Streams）
      float latBand = sin(vUv.y * 37.699); // 约 6 个主交替流速带
      float shearSpeed = latBand * 0.025 * uWindSpeed;
      float t = uTime * shearSpeed;

      // 边缘剪切涡流扰动
      float eddy = sin(vUv.x * 24.0 + uTime * 0.2) * 0.002 * (1.0 - abs(latBand));
      vec2 flowUv = vec2(vUv.x + t + eddy, vUv.y);

      vec4 col = texture2D(uMapTex, flowUv);
      vec3 N = normalize(vWorldNormal);
      vec3 L = normalize(uSunDir);

      float NdotL = dot(N, L);
      // 气态行星边缘暗化与柔和昼夜渐变
      float dayFactor = smoothstep(-0.2, 0.35, NdotL);

      // 气旋大气晨昏散射
      float sunset = smoothstep(-0.3, 0.05, NdotL) * (1.0 - smoothstep(0.05, 0.35, NdotL));
      vec3 jupiterSunset = vec3(0.95, 0.52, 0.18) * sunset * 0.42;

      vec3 lit = col.rgb * (dayFactor * 0.95 + 0.05) + jupiterSunset;
      gl_FragColor = vec4(lit, 1.0);
    }
  `;

  return new THREE.ShaderMaterial({
    uniforms: {
      uMapTex: { value: mapTex },
      uSunDir: { value: sunDir },
      uTime: { value: 0 },
      uWindSpeed: { value: windSpeed },
    },
    vertexShader,
    fragmentShader,
  });
}

/**
 * 2. 气态巨行星通用柔和云带材质 (土星、海王星、天王星)
 */
export function createGasGiantPlanetMaterial(
  mapTex: THREE.Texture,
  sunDir: THREE.Vector3,
  limbColorHex = '#38bdf8',
  windSpeed = 0.05
): THREE.ShaderMaterial {
  const limbColor = new THREE.Color(limbColorHex);

  const vertexShader = `
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vWorldNormal;
    varying vec3 vPosition;
    void main() {
      vUv = uv;
      vNormal = normalize(normalMatrix * normal);
      vPosition = (modelViewMatrix * vec4(position, 1.0)).xyz;
      vWorldNormal = normalize((modelMatrix * vec4(normal, 0.0)).xyz);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `;

  const fragmentShader = `
    uniform sampler2D uMapTex;
    uniform vec3 uSunDir;
    uniform vec3 uLimbColor;
    uniform float uTime;
    uniform float uWindSpeed;

    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vWorldNormal;
    varying vec3 vPosition;

    void main() {
      float t = uTime * uWindSpeed * 0.02;
      vec2 flowUv = vec2(vUv.x + t, vUv.y);
      vec4 baseCol = texture2D(uMapTex, flowUv);

      vec3 N = normalize(vWorldNormal);
      vec3 L = normalize(uSunDir);
      vec3 viewDir = normalize(-vPosition);

      float NdotL = dot(N, L);
      float dayFactor = smoothstep(-0.18, 0.32, NdotL);

      // 气态边缘漫反射菲涅尔辉光 (Limb Glow)
      float rim = pow(1.0 - max(0.0, dot(vNormal, viewDir)), 2.8);
      vec3 rimGlow = uLimbColor * rim * dayFactor * 0.45;

      vec3 lit = baseCol.rgb * (dayFactor * 0.94 + 0.06) + rimGlow;
      gl_FragColor = vec4(lit, 1.0);
    }
  `;

  return new THREE.ShaderMaterial({
    uniforms: {
      uMapTex: { value: mapTex },
      uSunDir: { value: sunDir },
      uLimbColor: { value: limbColor },
      uTime: { value: 0 },
      uWindSpeed: { value: windSpeed },
    },
    vertexShader,
    fragmentShader,
  });
}

/**
 * 3. 土星/天王星真实透光冰晶双面光环着色器 (迎光散射 + 背光通透 + 卡西尼缝)
 */
export function createSaturnRingMaterial(
  colorTex: THREE.Texture,
  alphaTex: THREE.Texture,
  sunDir: THREE.Vector3
): THREE.ShaderMaterial {
  const vertexShader = `
    varying vec2 vUv;
    varying vec3 vWorldNormal;
    varying vec3 vWorldPos;
    void main() {
      vUv = uv;
      vec4 wp = modelMatrix * vec4(position, 1.0);
      vWorldPos = wp.xyz;
      vWorldNormal = normalize((modelMatrix * vec4(normal, 0.0)).xyz);
      gl_Position = projectionMatrix * viewMatrix * wp;
    }
  `;

  const fragmentShader = `
    uniform sampler2D uColorTex;
    uniform sampler2D uAlphaTex;
    uniform vec3 uSunDir;

    varying vec2 vUv;
    varying vec3 vWorldNormal;
    varying vec3 vWorldPos;

    void main() {
      // 径向半径采样（环纹理沿径向展布）
      float rCoord = vUv.x;
      vec4 ringCol = texture2D(uColorTex, vec2(rCoord, 0.5));
      vec4 ringAlpha = texture2D(uAlphaTex, vec2(rCoord, 0.5));

      float alpha = ringAlpha.r * ringCol.a;
      if (alpha < 0.04) discard;

      vec3 N = normalize(vWorldNormal);
      vec3 L = normalize(uSunDir);

      // 双面光照：冰晶环微粒具有强烈的双向透光散射
      float NdotL = abs(dot(N, L));
      float light = smoothstep(0.0, 0.8, NdotL) * 0.85 + 0.15;

      vec3 finalCol = ringCol.rgb * light;
      gl_FragColor = vec4(finalCol, alpha * 0.92);
    }
  `;

  return new THREE.ShaderMaterial({
    uniforms: {
      uColorTex: { value: colorTex },
      uAlphaTex: { value: alphaTex },
      uSunDir: { value: sunDir },
    },
    vertexShader,
    fragmentShader,
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false,
  });
}
