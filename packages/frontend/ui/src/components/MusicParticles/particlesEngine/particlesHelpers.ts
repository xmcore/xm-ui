import { ParticleEffectType } from '../types';

// 🛡️ [性能] hex → rgb 解析结果缓存：粒子渲染每帧每粒子都会调用 hexToRgb 拼接 strokeStyle，
// 颜色取值来自有限集合（主题色/调色板），缓存后每帧省去正则/parseInt 字符串解析开销。
const HEX_RGB_CACHE = new Map<string, string>();
const HEX_RGB_CACHE_LIMIT = 128;

export function hexToRgb(cStr: string): string {
  if (!cStr) return '168, 85, 247';
  const cached = HEX_RGB_CACHE.get(cStr);
  if (cached) return cached;

  const t = cStr.trim();
  let out = '';
  if (t.startsWith('rgb')) {
    const m = t.match(/\d+,\s*\d+,\s*\d+/);
    out = m ? m[0] : '168, 85, 247';
  } else {
    let c = t.replace('#', '');
    if (c.length === 3) c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2];
    const num = parseInt(c, 16);
    out = isNaN(num) ? '168, 85, 247' : `${(num >> 16) & 255}, ${(num >> 8) & 255}, ${num & 255}`;
  }

  if (HEX_RGB_CACHE.size >= HEX_RGB_CACHE_LIMIT) {
    const firstKey = HEX_RGB_CACHE.keys().next().value!;
    HEX_RGB_CACHE.delete(firstKey);
  }
  HEX_RGB_CACHE.set(cStr, out);
  return out;
}

export const ALL_2D_PARTICLE_TYPES: ParticleEffectType[] = [
  'love_heartbeat', 'dreamy_bubbles', 'hexa_orbit_gravity', 'lyric_singularity',
  'hyper_warp', 'deepsea_jellyfish', 'crystal_butterfly', 'cherry_blossom', 'golden_autumn',
  'quantum_fusion', 'lightning_storm', 'phoenix_flame', 'supernova_shock', 'magic_astrolabe',
  'orbit', 'fountain', 'aurora', 'explode', 'meteor', 'wave', 'fireflies', 'vortex', 'snow', 'spark',
  'plasma_halo', 'hologram_matrix', 'superstring_vibe', 'solar_flare', 'quantum_tunnel',
  'crystal_shatter', 'nebula_ribbon', 'cosmic_dust', 'pulse_sonar', 'prism_rainbow'
];

export function createActiveTypeEmitter(onActiveTypeChange?: (type: ParticleEffectType) => void) {
  let lastEmittedType: string | null = null;

  return (actType: ParticleEffectType) => {
    if (lastEmittedType === actType) return;
    lastEmittedType = actType;

    if (typeof window !== 'undefined') {
      (window as any).__xm_active_particle__ = actType;
      queueMicrotask(() => {
        window.dispatchEvent(new CustomEvent('xm_particle_active_change', { detail: actType }));
      });
    }
    if (onActiveTypeChange) {
      queueMicrotask(() => {
        onActiveTypeChange(actType);
      });
    }
  };
}

export function createParticleDeckShuffler() {
  let deck: ParticleEffectType[] = [];
  let pointer = 0;
  let lastItem: ParticleEffectType | undefined;

  const shuffle = () => {
    deck = [...ALL_2D_PARTICLE_TYPES];
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = deck[i]; deck[i] = deck[j]; deck[j] = tmp;
    }
    if (lastItem && deck.length > 1 && deck[0] === lastItem) {
      const tmp = deck[0]; deck[0] = deck[deck.length - 1]; deck[deck.length - 1] = tmp;
    }
    pointer = 0;
  };

  return (): ParticleEffectType => {
    if (deck.length === 0 || pointer >= deck.length) shuffle();
    const item = deck[pointer++];
    lastItem = item;
    return item;
  };
}
