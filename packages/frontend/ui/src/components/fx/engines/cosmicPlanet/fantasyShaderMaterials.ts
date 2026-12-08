/**
 * 流光画卷 - 原创空灵幻想天体专属 3A 物理着色器材质集 (FantasyShaderMaterials)
 * 涵盖 7 款原创天体：
 * 1. 极夜冰歌 (Cryo Aurora)
 * 2. 苍蓝深渊 (Abyssal Oceanis)
 * 3. 星穹花境 (Bloom Genesis)
 * 4. 时空裂隙 (Chrono Rift)
 * 5. 维度解构 (Voxel Collapse)
 * 6. 洛希撕裂 (Roche Disruption)
 * 7. 戴森神格 (Cyber Titan)
 * 单文件严格死锁在 300 行内
 */
import * as THREE from 'three';

const COMMON_VERTEX_SHADER = `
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

interface FantasyMatConfig {
  specPower: number;
  specIntensity: number;
  specColorHex: string;
  emitExpr: string;
  haloColorHex: string;
  haloIntensity: number;
}

function buildFantasyMaterial(
  mapTex: THREE.Texture,
  sunDir: THREE.Vector3,
  cfg: FantasyMatConfig
): THREE.ShaderMaterial {
  const specC = new THREE.Color(cfg.specColorHex);
  const haloC = new THREE.Color(cfg.haloColorHex);

  const fragmentShader = `
    uniform sampler2D uMapTex;
    uniform vec3 uSunDir;
    uniform vec3 uCameraPos;
    uniform vec3 uSpecColor;
    uniform vec3 uHaloColor;
    varying vec2 vUv;
    varying vec3 vWorldNormal;
    varying vec3 vWorldPos;

    void main() {
      vec4 col = texture2D(uMapTex, vUv);
      vec3 N = normalize(vWorldNormal);
      vec3 L = normalize(uSunDir);
      vec3 V = normalize(uCameraPos - vWorldPos);
      vec3 H = normalize(L + V);

      float NdotL = dot(N, L);
      float dayFactor = smoothstep(-0.15, 0.25, NdotL);

      // 镜面反射高光
      float NdotH = max(0.0, dot(N, H));
      float spec = pow(NdotH, ${cfg.specPower.toFixed(1)}) * ${cfg.specIntensity.toFixed(2)} * dayFactor;
      vec3 specularColor = uSpecColor * spec;

      // 专属特效自发光提取
      vec3 emitColor = ${cfg.emitExpr};

      // 菲涅尔空间电离辉光
      float fresnel = pow(1.0 - max(0.0, dot(N, V)), 3.5);
      vec3 halo = uHaloColor * fresnel * ${cfg.haloIntensity.toFixed(2)};

      // 晨昏环境微光
      float sunset = smoothstep(-0.25, 0.04, NdotL) * (1.0 - smoothstep(0.04, 0.32, NdotL));
      vec3 sunsetGlow = uHaloColor * sunset * 0.35;

      vec3 lit = col.rgb * dayFactor + specularColor + sunsetGlow;
      gl_FragColor = vec4(lit + col.rgb * 0.06 + emitColor + halo, 1.0);
    }
  `;

  return new THREE.ShaderMaterial({
    uniforms: {
      uMapTex: { value: mapTex },
      uSunDir: { value: sunDir },
      uCameraPos: { value: new THREE.Vector3(0, 0, 5) },
      uSpecColor: { value: specC },
      uHaloColor: { value: haloC },
    },
    vertexShader: COMMON_VERTEX_SHADER,
    fragmentShader,
  });
}

/** 1. 极夜冰歌物理材质 */
export function createCryoAuroraMaterial(mapTex: THREE.Texture, sunDir: THREE.Vector3): THREE.ShaderMaterial {
  return buildFantasyMaterial(mapTex, sunDir, {
    specPower: 48.0,
    specIntensity: 1.6,
    specColorHex: '#d9f99d',
    emitExpr: 'col.rgb * smoothstep(0.4, 0.85, col.g) * (1.0 - col.r * 0.6) * 2.0',
    haloColorHex: '#34d399',
    haloIntensity: 0.4,
  });
}

/** 2. 苍蓝深渊物理水面材质 */
export function createAbyssalOceanMaterial(mapTex: THREE.Texture, sunDir: THREE.Vector3): THREE.ShaderMaterial {
  return buildFantasyMaterial(mapTex, sunDir, {
    specPower: 64.0,
    specIntensity: 2.8,
    specColorHex: '#fef08a',
    emitExpr: 'col.rgb * max(smoothstep(0.4, 0.9, col.r), smoothstep(0.4, 0.9, col.g)) * 2.2',
    haloColorHex: '#38bdf8',
    haloIntensity: 0.5,
  });
}

/** 3. 星穹花境物理生物发光材质 */
export function createBloomGenesisMaterial(mapTex: THREE.Texture, sunDir: THREE.Vector3): THREE.ShaderMaterial {
  return buildFantasyMaterial(mapTex, sunDir, {
    specPower: 32.0,
    specIntensity: 1.4,
    specColorHex: '#ecfccb',
    emitExpr: 'col.rgb * smoothstep(0.35, 0.8, max(col.g, col.b * 1.2)) * 2.5',
    haloColorHex: '#10b981',
    haloIntensity: 0.6,
  });
}

/** 4. 时空裂隙高能等离子与碎岩材质 */
export function createChronoRiftMaterial(mapTex: THREE.Texture, sunDir: THREE.Vector3): THREE.ShaderMaterial {
  return buildFantasyMaterial(mapTex, sunDir, {
    specPower: 24.0,
    specIntensity: 1.2,
    specColorHex: '#e9d5ff',
    emitExpr: 'col.rgb * smoothstep(0.5, 0.95, max(col.b, col.r * 0.9)) * 3.5',
    haloColorHex: '#c084fc',
    haloIntensity: 0.8,
  });
}

/** 5. 维度解构矩阵方块坍缩材质 */
export function createVoxelCollapseMaterial(mapTex: THREE.Texture, sunDir: THREE.Vector3): THREE.ShaderMaterial {
  return buildFantasyMaterial(mapTex, sunDir, {
    specPower: 36.0,
    specIntensity: 1.8,
    specColorHex: '#fef08a',
    emitExpr: 'col.rgb * max(smoothstep(0.45, 0.9, col.r * 1.3), smoothstep(0.4, 0.9, col.b)) * 3.0',
    haloColorHex: '#38bdf8',
    haloIntensity: 0.7,
  });
}

/** 6. 洛希极限潮汐撕裂与黑洞透镜材质 */
export function createRocheDisruptionMaterial(mapTex: THREE.Texture, sunDir: THREE.Vector3): THREE.ShaderMaterial {
  return buildFantasyMaterial(mapTex, sunDir, {
    specPower: 40.0,
    specIntensity: 2.2,
    specColorHex: '#fed7aa',
    emitExpr: 'col.rgb * smoothstep(0.35, 0.9, max(col.r * 1.4, col.g * 1.1)) * 3.2',
    haloColorHex: '#f97316',
    haloIntensity: 0.9,
  });
}

/** 7. 戴森神格机械内核与黄金齿轮材质 */
export function createCyberTitanMaterial(mapTex: THREE.Texture, sunDir: THREE.Vector3): THREE.ShaderMaterial {
  return buildFantasyMaterial(mapTex, sunDir, {
    specPower: 50.0,
    specIntensity: 2.4,
    specColorHex: '#bae6fd',
    emitExpr: 'col.rgb * max(smoothstep(0.4, 0.85, col.b * 1.5), smoothstep(0.5, 0.9, col.r * col.g)) * 2.8',
    haloColorHex: '#06b6d4',
    haloIntensity: 0.6,
  });
}

/** 8. 灭世冲撞天体大碰撞与白炽冲击波材质 */
export function createImpactCataclysmMaterial(mapTex: THREE.Texture, sunDir: THREE.Vector3): THREE.ShaderMaterial {
  return buildFantasyMaterial(mapTex, sunDir, {
    specPower: 28.0,
    specIntensity: 1.5,
    specColorHex: '#fef08a',
    emitExpr: 'col.rgb * smoothstep(0.4, 0.95, max(col.r * 1.6, col.g * 1.2)) * 3.8',
    haloColorHex: '#fbbf24',
    haloIntensity: 0.95,
  });
}

/** 9. 流浪巨擎刺破苍穹离子光柱与极寒冰原材质 */
export function createWanderingThrusterMaterial(mapTex: THREE.Texture, sunDir: THREE.Vector3): THREE.ShaderMaterial {
  return buildFantasyMaterial(mapTex, sunDir, {
    specPower: 45.0,
    specIntensity: 2.0,
    specColorHex: '#93c5fd',
    emitExpr: 'col.rgb * max(smoothstep(0.35, 0.85, col.b * 1.8), smoothstep(0.45, 0.9, col.r * 1.2)) * 3.5',
    haloColorHex: '#60a5fa',
    haloIntensity: 0.85,
  });
}

/** 10. 月落焚天洛希流星火雨与烈焰撞击坑材质 */
export function createMoonfallCataclysmMaterial(mapTex: THREE.Texture, sunDir: THREE.Vector3): THREE.ShaderMaterial {
  return buildFantasyMaterial(mapTex, sunDir, {
    specPower: 24.0,
    specIntensity: 1.2,
    specColorHex: '#fca5a5',
    emitExpr: 'col.rgb * smoothstep(0.4, 0.9, max(col.r * 1.5, col.g * 0.8)) * 3.2',
    haloColorHex: '#ea580c',
    haloIntensity: 0.9,
  });
}
