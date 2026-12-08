/**
 * 自研「动容视界」(xm-avatar) 高颜值粒子流体生命体矢量渲染引擎
 * 100% 本地运算与几何物理着色，包含 8 大当代年轻人心绪物语：
 * 1. koi (曜金锦鲤) 2. zen (禅意木鱼) 3. cyber (极客破界) 4. healing (治愈猫猫)
 * 5. cosmic (心流星海) 6. blackhole (情绪粉碎) 7. aurora (极光幻境) 8. quantum (量子跃迁)
 */
import { renderKoiSvg, renderZenSvg, renderCyberSvg, renderHealingSvg } from './avatarSvgThemes1';
import { renderCosmicSvg, renderBlackholeSvg, renderAuroraSvg, renderQuantumSvg } from './avatarSvgThemes2';

export function generateSelfHostedAvatarSvg(seed: string, forcedTheme?: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash << 5) - hash + seed.charCodeAt(i);
    hash |= 0;
  }
  const h = Math.abs(hash);

  if (forcedTheme) {
    switch (forcedTheme.toLowerCase()) {
      case 'koi': return renderKoiSvg(h);
      case 'zen': return renderZenSvg(h);
      case 'cyber': return renderCyberSvg(h);
      case 'healing': return renderHealingSvg(h);
      case 'cosmic': return renderCosmicSvg(h);
      case 'blackhole': return renderBlackholeSvg(h);
      case 'aurora': return renderAuroraSvg(h);
      case 'quantum': return renderQuantumSvg(h);
      default: break;
    }
  }

  const mode = h % 8;
  switch (mode) {
    case 0:
      return renderKoiSvg(h);
    case 1:
      return renderZenSvg(h);
    case 2:
      return renderCyberSvg(h);
    case 3:
      return renderHealingSvg(h);
    case 4:
      return renderCosmicSvg(h);
    case 5:
      return renderBlackholeSvg(h);
    case 6:
      return renderAuroraSvg(h);
    default:
      return renderQuantumSvg(h);
  }
}

export const PRESET_AVATAR_SEEDS = [
  'koi-gold-fortune-01', 'zen-wood-calm-02', 'cyber-vanguard-03', 'healing-cat-warm-04',
  'cosmic-flow-deep-05', 'blackhole-reset-06', 'aurora-dream-07', 'quantum-core-08',
] as const;

export const PRESET_AVATAR_URLS = PRESET_AVATAR_SEEDS.map((seed) => generateSelfHostedAvatarSvg(seed));

export function getPresetAvatar(seed?: string | null): string {
  const safeSeed = seed && seed.trim() ? seed.trim() : 'xmcore-user-guest';
  return generateSelfHostedAvatarSvg(safeSeed);
}

export function getSelfHostedAvatarApiUrl(seed?: string | null): string {
  const safeSeed = seed && seed.trim() ? seed.trim() : 'guest';
  return `https://xmcore.top/api/xm-avatar/v1/render?seed=${encodeURIComponent(safeSeed)}`;
}

export * from './avatarSvgThemes1';
export * from './avatarSvgThemes2';
