/**
 * 流光画卷 - 超写实 3A 级地球着色器材质库 (EarthShaderMaterials)
 * 包含：真实地貌昼夜混合、海洋镜面高光反射、城市夜景灯火、
 * 动态气旋蒸气流动卷云层、以及真实瑞利物理大气散射。
 * 单文件严格死锁在 300 行内。
 */
import * as THREE from 'three';

export interface EarthTextureMaps {
  day: THREE.Texture;
  night: THREE.Texture;
  specular: THREE.Texture;
  normal: THREE.Texture;
  clouds: THREE.Texture;
}

/**
 * 1. 地球地表物理材质 (昼夜交替 + 海洋镜面高光 + 城市灯火 + 晨昏霞光)
 */
export function createEarthSurfaceMaterial(
  textures: Pick<EarthTextureMaps, 'day' | 'night' | 'specular' | 'normal'>,
  sunDirection: THREE.Vector3
): THREE.ShaderMaterial {
  const vertexShader = `
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vWorldNormal;
    varying vec3 vWorldPos;

    void main() {
      vUv = uv;
      vNormal = normalize(normalMatrix * normal);
      vec4 worldPos = modelMatrix * vec4(position, 1.0);
      vWorldPos = worldPos.xyz;
      vWorldNormal = normalize((modelMatrix * vec4(normal, 0.0)).xyz);
      gl_Position = projectionMatrix * viewMatrix * worldPos;
    }
  `;

  const fragmentShader = `
    uniform sampler2D uDayTex;
    uniform sampler2D uNightTex;
    uniform sampler2D uSpecularTex;
    uniform sampler2D uNormalTex;
    uniform vec3 uSunDir;
    uniform vec3 uCameraPos;

    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vWorldNormal;
    varying vec3 vWorldPos;

    void main() {
      vec4 dayColor = texture2D(uDayTex, vUv);
      vec4 nightColor = texture2D(uNightTex, vUv);
      vec4 specMask = texture2D(uSpecularTex, vUv);
      vec4 normalSample = texture2D(uNormalTex, vUv);

      // 地表微法线扰动，突出地形山脉明暗纵深
      vec3 bump = (normalSample.xyz * 2.0 - 1.0) * 0.35;
      vec3 N = normalize(vWorldNormal + bump);
      vec3 L = normalize(uSunDir);
      vec3 V = normalize(uCameraPos - vWorldPos);
      vec3 H = normalize(L + V);

      float NdotL = dot(N, L);

      // 1. 昼夜平滑过渡
      float dayFactor = smoothstep(-0.12, 0.22, NdotL);

      // 2. 晨昏线日落暖金霞光 (Terminator Sunset Glow)
      float sunsetFactor = smoothstep(-0.25, 0.05, NdotL) * (1.0 - smoothstep(0.05, 0.35, NdotL));
      vec3 sunsetGlow = vec3(0.98, 0.48, 0.16) * sunsetFactor * 0.52;

      // 3. 海洋镜面高光 (Specular Highlight)
      float oceanMask = smoothstep(0.1, 0.8, specMask.r);
      float NdotH = max(0.0, dot(N, H));
      float specular = pow(NdotH, 60.0) * oceanMask * 2.4 * dayFactor;
      float oceanFresnel = pow(1.0 - max(0.0, dot(N, V)), 4.0) * 0.3 * oceanMask * dayFactor;
      vec3 specColor = vec3(1.0, 0.95, 0.86) * (specular + oceanFresnel);

      // 4. 白昼颜色合成
      vec3 litColor = dayColor.rgb * dayFactor + sunsetGlow + specColor;

      // 5. 黑夜半球璀璨城市群灯光
      float nightFactor = smoothstep(0.12, -0.16, NdotL);
      vec3 cityLights = nightColor.rgb * nightFactor * 2.6;

      // 6. 太空深邃冷光漫射
      vec3 ambient = dayColor.rgb * 0.038;

      gl_FragColor = vec4(litColor + cityLights + ambient, 1.0);
    }
  `;

  return new THREE.ShaderMaterial({
    uniforms: {
      uDayTex: { value: textures.day },
      uNightTex: { value: textures.night },
      uSpecularTex: { value: textures.specular },
      uNormalTex: { value: textures.normal },
      uSunDir: { value: sunDirection },
      uCameraPos: { value: new THREE.Vector3(0, 0, 5) },
    },
    vertexShader,
    fragmentShader,
    depthTest: true,
    depthWrite: true,
  });
}

/**
 * 2. 动态气旋蒸气卷云着色器 (支持风速风向、流体相位扰动与晨昏霞光)
 */
export function createEarthCloudMaterial(
  cloudTexture: THREE.Texture,
  sunDirection: THREE.Vector3,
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
      vec4 worldPos = modelMatrix * vec4(position, 1.0);
      vWorldPos = worldPos.xyz;
      vWorldNormal = normalize((modelMatrix * vec4(normal, 0.0)).xyz);
      gl_Position = projectionMatrix * viewMatrix * worldPos;
    }
  `;

  const fragmentShader = `
    uniform sampler2D uCloudTex;
    uniform vec3 uSunDir;
    uniform float uTime;
    uniform float uWindSpeed;
    uniform float uOpacity;

    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vWorldNormal;
    varying vec3 vWorldPos;

    void main() {
      vec3 N = normalize(vWorldNormal);
      vec3 L = normalize(uSunDir);
      float NdotL = dot(N, L);

      // 双相位流动扰动（模拟高空大气急流风速与蒸气液态翻滚）
      float t = uTime * uWindSpeed;
      vec2 flow1 = vec2(t * 0.03, 0.0);
      vec2 flow2 = vec2((t + 8.0) * 0.024, sin(t * 0.15 + vUv.x * 4.0) * 0.003);

      vec4 c1 = texture2D(uCloudTex, vUv + flow1);
      vec4 c2 = texture2D(uCloudTex, vUv + flow2);

      float d1 = max(c1.r, c1.a);
      float d2 = max(c2.r, c2.a);
      float phase = sin(uTime * 0.3) * 0.5 + 0.5;
      float density = mix(d1, d2, phase);

      // �����͸���ȣ�����ƽ�����ɣ��ž�����������ͼ��͸
      float coverage = smoothstep(0.06, 0.42, density);

      // 云层受光与晨昏线日落霞光
      float dayFactor = smoothstep(-0.16, 0.22, NdotL);
      float sunset = smoothstep(-0.25, 0.02, NdotL) * (1.0 - smoothstep(0.02, 0.28, NdotL));
      vec3 sunsetCloud = vec3(1.0, 0.52, 0.2) * sunset * 0.65;

      vec3 cloudColor = vec3(0.98, 0.99, 1.0) * (dayFactor * 0.85 + 0.15) + sunsetCloud;
      float alpha = coverage * density * uOpacity * (dayFactor * 0.45 + 0.55);

      gl_FragColor = vec4(cloudColor, alpha);
    }
  `;

  return new THREE.ShaderMaterial({
    uniforms: {
      uCloudTex: { value: cloudTexture },
      uSunDir: { value: sunDirection },
      uTime: { value: 0 },
      uWindSpeed: { value: windSpeed },
      uOpacity: { value: 0.85 },
    },
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    blending: THREE.NormalBlending,
  });
}

/**
 * 3. 真实物理瑞利散射与柔美菲涅尔大气光晕 (向阳蔚蓝剔透，晨昏金红，外缘消隐无硬线)
 */
export function createEarthAtmosphereMaterial(
  sunDirection: THREE.Vector3,
  atmosphereHex = '#38bdf8'
): THREE.ShaderMaterial {
  const atmosColor = new THREE.Color(atmosphereHex);
  const sunsetColor = new THREE.Color('#f97316');

  const vertexShader = `
    varying vec3 vNormal;
    varying vec3 vWorldNormal;
    varying vec3 vPosition;

    void main() {
      // 采用内向法线，使得视线穿过球体边缘切向时计算出真实物理光学厚度
      vNormal = normalize(normalMatrix * (-normal));
      vWorldNormal = normalize((modelMatrix * vec4(-normal, 0.0)).xyz);
      vPosition = (modelViewMatrix * vec4(position, 1.0)).xyz;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `;

  const fragmentShader = `
    uniform vec3 uSunDir;
    uniform vec3 uAtmosColor;
    uniform vec3 uSunsetColor;

    varying vec3 vNormal;
    varying vec3 vWorldNormal;
    varying vec3 vPosition;

    void main() {
      vec3 viewDir = normalize(-vPosition);
      vec3 N = normalize(vNormal);
      vec3 WN = normalize(vWorldNormal);
      vec3 L = normalize(uSunDir);

      float cosTheta = clamp(dot(N, viewDir), 0.0, 1.0);
      float intensity = pow(1.0 - cosTheta, 3.2);

      // 最外轮廓平滑衰减至零：彻底消灭实心硬描边
      float edgeFade = smoothstep(0.0, 0.22, cosTheta);
      intensity *= edgeFade;

      // 向阳面受光，背光面沉入夜空，晨昏线呈现霞光
      float sunFacing = dot(WN, -L);
      float dayGlow = smoothstep(-0.2, 0.45, sunFacing);
      float sunsetGlow = smoothstep(-0.35, -0.02, sunFacing) * (1.0 - smoothstep(-0.02, 0.3, sunFacing));

      vec3 color = uAtmosColor * (dayGlow * 1.08 + 0.04) + uSunsetColor * sunsetGlow * 1.4;
      float alpha = intensity * (dayGlow * 0.92 + sunsetGlow * 0.75 + 0.03);

      gl_FragColor = vec4(color, alpha);
    }
  `;

  return new THREE.ShaderMaterial({
    uniforms: {
      uSunDir: { value: sunDirection },
      uAtmosColor: { value: atmosColor },
      uSunsetColor: { value: sunsetColor },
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
