/**
 * 流光画卷 - 3D 宇宙星球着色器材质库 (Shader Materials)
 * 包含电影级菲涅尔大气辉光、真实昼夜晨昏线混合、土星光环与深空星云天幕
 * 单文件严格遵守 < 300 行规范
 */
import * as THREE from 'three';

/**
 * 1. 大气层柔美物理菲涅尔光晕材质 (Soft Atmospheric Fresnel Glow)
 * 彻底消除生硬彩色描边圈：采用内向法线与视线切向厚度积聚模型，外缘平滑消融入深空
 */
export function createAtmosphereMaterial(colorHex: string): THREE.ShaderMaterial {
  const color = new THREE.Color(colorHex);

  const vertexShader = `
    varying vec3 vNormal;
    varying vec3 vPosition;
    void main() {
      // 采用内向法线 (离开表面指向球心)，保证视线切向点积在边缘平滑收敛
      vNormal = normalize(normalMatrix * (-normal));
      vPosition = (modelViewMatrix * vec4(position, 1.0)).xyz;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `;

  const fragmentShader = `
    uniform vec3 uColor;
    varying vec3 vNormal;
    varying vec3 vPosition;
    void main() {
      vec3 viewDir = normalize(-vPosition);
      vec3 N = normalize(vNormal);
      float cosTheta = clamp(dot(N, viewDir), 0.0, 1.0);
      // 边缘切向大气积聚辉光
      float glow = pow(1.0 - cosTheta, 3.4);
      // 外缘平滑过渡羽化：最外轮廓处透明度归零，彻底消灭生硬描边切割线
      float edgeFade = smoothstep(0.0, 0.22, cosTheta);
      float alpha = glow * edgeFade * 0.92;
      gl_FragColor = vec4(uColor, alpha);
    }
  `;

  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: color },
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
 * 2. 真实昼夜晨昏线混合着色器 (Day-Night Blend with Terminator Sunset)
 */
export function createDayNightMaterial(
  dayTexture: THREE.Texture,
  nightTexture: THREE.Texture | null,
  sunDirection: THREE.Vector3
): THREE.ShaderMaterial {
  const vertexShader = `
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vWorldNormal;
    void main() {
      vUv = uv;
      vNormal = normalize(normalMatrix * normal);
      vWorldNormal = normalize((modelMatrix * vec4(normal, 0.0)).xyz);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `;

  const fragmentShader = `
    uniform sampler2D uDayTex;
    uniform sampler2D uNightTex;
    uniform bool uHasNight;
    uniform vec3 uSunDir;
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vWorldNormal;

    void main() {
      vec4 dayColor = texture2D(uDayTex, vUv);
      float NdotL = dot(vWorldNormal, normalize(uSunDir));

      // 昼夜平滑过渡
      float dayFactor = smoothstep(-0.15, 0.25, NdotL);

      // 晨昏线日落暖金霞光散射 (Terminator Glow)
      float sunsetFactor = smoothstep(-0.25, 0.05, NdotL) * (1.0 - smoothstep(0.05, 0.35, NdotL));
      vec3 sunsetGlow = vec3(0.98, 0.45, 0.15) * sunsetFactor * 0.45;

      vec3 finalRgb = dayColor.rgb * dayFactor + sunsetGlow;

      if (uHasNight) {
        vec4 nightColor = texture2D(uNightTex, vUv);
        float nightFactor = 1.0 - dayFactor;
        finalRgb += nightColor.rgb * nightFactor * 2.2;
      } else {
        vec3 darkAmbient = dayColor.rgb * 0.06;
        finalRgb += darkAmbient * (1.0 - dayFactor);
      }

      gl_FragColor = vec4(finalRgb, 1.0);
    }
  `;

  return new THREE.ShaderMaterial({
    uniforms: {
      uDayTex: { value: dayTexture },
      uNightTex: { value: nightTexture || new THREE.Texture() },
      uHasNight: { value: !!nightTexture },
      uSunDir: { value: sunDirection },
    },
    vertexShader,
    fragmentShader,
  });
}

/**
 * 3. 土星/系外行星环带双面材质
 */
export function createRingShaderMaterial(ringTexture: THREE.Texture): THREE.ShaderMaterial {
  const vertexShader = `
    varying vec2 vUv;
    varying vec3 vPosition;
    void main() {
      vUv = uv;
      vPosition = position;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `;

  const fragmentShader = `
    uniform sampler2D uRingTex;
    varying vec2 vUv;
    varying vec3 vPosition;

    void main() {
      vec4 texColor = texture2D(uRingTex, vec2(vUv.x, 0.5));
      gl_FragColor = texColor;
    }
  `;

  return new THREE.ShaderMaterial({
    uniforms: {
      uRingTex: { value: ringTexture },
    },
    vertexShader,
    fragmentShader,
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false,
  });
}

/**
 * 4. 浩瀚深空银河星云天幕背景球 (Cosmic Nebula Sky Sphere)
 */
export function createNebulaSkySphere(): THREE.Mesh {
  const geo = new THREE.SphereGeometry(200, 32, 24);
  const vertexShader = `
    varying vec3 vWorldPos;
    void main() {
      vWorldPos = position;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `;
  const fragmentShader = `
    varying vec3 vWorldPos;
    void main() {
      vec3 dir = normalize(vWorldPos);
      float galacticPlane = abs(dir.y * 0.75 + dir.x * 0.45);
      float nebulaFactor = pow(clamp(1.0 - galacticPlane, 0.0, 1.0), 2.2);
      vec3 deepSpace = vec3(0.012, 0.016, 0.038);
      vec3 nebulaPurple = vec3(0.065, 0.03, 0.14);
      vec3 nebulaCyan = vec3(0.018, 0.055, 0.12);
      vec3 col = mix(deepSpace, nebulaPurple, nebulaFactor * 0.7);
      col = mix(col, nebulaCyan, pow(clamp(dir.z * 0.5 + 0.5, 0.0, 1.0), 2.0) * 0.35);
      gl_FragColor = vec4(col, 1.0);
    }
  `;
  const mat = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    side: THREE.BackSide,
    depthWrite: false,
  });
  return new THREE.Mesh(geo, mat);
}

/**
 * 5. 3D 深度深空繁星与星云粒子
 */
export function createStarfieldParticles(count = 1200): THREE.Points {
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);

  const starColors = [
    new THREE.Color('#ffffff'),
    new THREE.Color('#bae6fd'),
    new THREE.Color('#fef08a'),
    new THREE.Color('#fbcfe8'),
    new THREE.Color('#a7f3d0'),
  ];

  for (let i = 0; i < count; i++) {
    const r = 35 + Math.random() * 65;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(Math.random() * 2 - 1);

    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = r * Math.cos(phi);

    const c = starColors[Math.floor(Math.random() * starColors.length)];
    const brightness = 0.6 + Math.random() * 0.4;
    colors[i * 3] = c.r * brightness;
    colors[i * 3 + 1] = c.g * brightness;
    colors[i * 3 + 2] = c.b * brightness;
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const material = new THREE.PointsMaterial({
    size: 0.25,
    vertexColors: true,
    transparent: true,
    opacity: 0.92,
  });

  return new THREE.Points(geometry, material);
}
