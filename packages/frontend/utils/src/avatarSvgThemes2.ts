import { generateParticleNodes } from './avatarSvgThemes1';

// 5. 心流星海 · 银河旋臂与深空星轨
export function renderCosmicSvg(h: number): string {
  const particles = generateParticleNodes(h, '#6366f1', '#a855f7', '#38bdf8');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
    <defs>
      <radialGradient id="csg-${h}" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#818cf8" stop-opacity="0.95"/>
        <stop offset="50%" stop-color="#6366f1" stop-opacity="0.7"/>
        <stop offset="85%" stop-color="#4338ca" stop-opacity="0.35"/>
        <stop offset="100%" stop-color="#020617" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="csl-${h}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#38bdf8"/>
        <stop offset="100%" stop-color="#c084fc"/>
      </linearGradient>
      <filter id="csf-${h}" x="-25%" y="-25%" width="150%" height="150%">
        <feGaussianBlur stdDeviation="3.2" result="blur"/>
        <feMerge>
          <feMergeNode in="blur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <circle cx="60" cy="60" r="58" fill="#020617"/>
    <circle cx="60" cy="60" r="56" fill="url(#csg-${h})"/>
    <circle cx="60" cy="60" r="46" fill="none" stroke="#818cf8" stroke-width="1.2" stroke-dasharray="6 8" stroke-opacity="0.45"/>
    <circle cx="60" cy="60" r="32" fill="none" stroke="url(#csl-${h})" stroke-width="1.6" stroke-opacity="0.6"/>
    <path d="M60,60 C75,45 96,56 90,80 C84,94 66,96 52,88 C34,78 28,56 38,38 C48,20 72,18 90,26" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-opacity="0.8" filter="url(#csf-${h})"/>
    <path d="M60,60 C45,75 24,64 28,40 C34,26 54,24 68,32 C86,42 92,64 82,82 C72,98 48,100 32,92" fill="none" stroke="#a5b4fc" stroke-width="1.8" stroke-linecap="round" stroke-opacity="0.6" filter="url(#csf-${h})"/>
    <g filter="url(#csf-${h})">${particles}</g>
    <circle cx="60" cy="60" r="10" fill="#ffffff" fill-opacity="0.9" filter="url(#csf-${h})"/>
    <line x1="46" y1="60" x2="74" y2="60" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" stroke-opacity="0.9"/>
    <line x1="60" y1="46" x2="60" y2="74" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" stroke-opacity="0.9"/>
    <circle cx="60" cy="60" r="4" fill="#4f46e5"/>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

// 6. 情绪粉碎 · 黑洞吸积盘与湮灭喷流
export function renderBlackholeSvg(h: number): string {
  const particles = generateParticleNodes(h, '#a855f7', '#14b8a6', '#f43f5e');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
    <defs>
      <radialGradient id="bhg-${h}" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#581c87" stop-opacity="0.95"/>
        <stop offset="50%" stop-color="#1e1b4b" stop-opacity="0.7"/>
        <stop offset="85%" stop-color="#020617" stop-opacity="0.4"/>
        <stop offset="100%" stop-color="#020617" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="bhl-${h}" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#2dd4bf"/>
        <stop offset="50%" stop-color="#fbbf24"/>
        <stop offset="100%" stop-color="#f43f5e"/>
      </linearGradient>
      <filter id="bhf-${h}" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="3.2" result="blur"/>
        <feMerge>
          <feMergeNode in="blur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <circle cx="60" cy="60" r="58" fill="#020617"/>
    <circle cx="60" cy="60" r="56" fill="url(#bhg-${h})"/>
    <ellipse cx="60" cy="60" rx="46" ry="16" fill="none" stroke="url(#bhl-${h})" stroke-width="2.6" stroke-opacity="0.9" transform="rotate(-28 60 60)"/>
    <circle cx="60" cy="60" r="44" fill="none" stroke="#2dd4bf" stroke-width="1.2" stroke-dasharray="6 8" stroke-opacity="0.4"/>
    <g filter="url(#bhf-${h})">${particles}</g>
    <line x1="60" y1="16" x2="60" y2="104" stroke="#ffffff" stroke-width="1.8" stroke-dasharray="4 4" stroke-opacity="0.6"/>
    <circle cx="60" cy="60" r="18" fill="#000000"/>
    <circle cx="60" cy="60" r="18" fill="none" stroke="#2dd4bf" stroke-width="2.2" stroke-opacity="0.85" filter="url(#bhf-${h})"/>
    <circle cx="60" cy="60" r="6" fill="#ffffff" fill-opacity="0.4"/>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

// 7. 极光幻境 · 灵感漫游流光幔帐
export function renderAuroraSvg(h: number): string {
  const particles = generateParticleNodes(h, '#06b6d4', '#ec4899', '#38bdf8');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
    <defs>
      <radialGradient id="aug-${h}" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#06b6d4" stop-opacity="0.9"/>
        <stop offset="50%" stop-color="#3b82f6" stop-opacity="0.6"/>
        <stop offset="85%" stop-color="#ec4899" stop-opacity="0.35"/>
        <stop offset="100%" stop-color="#082f49" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="aurwave-${h}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#06b6d4"/>
        <stop offset="50%" stop-color="#38bdf8"/>
        <stop offset="100%" stop-color="#ec4899"/>
      </linearGradient>
      <filter id="auf-${h}" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="3.2" result="blur"/>
        <feMerge>
          <feMergeNode in="blur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <circle cx="60" cy="60" r="58" fill="#041e2f"/>
    <circle cx="60" cy="60" r="56" fill="url(#aug-${h})"/>
    <circle cx="60" cy="60" r="45" fill="none" stroke="#38bdf8" stroke-width="1.2" stroke-dasharray="6 6" stroke-opacity="0.5"/>
    <path d="M20,70 Q45,32 60,64 T100,48" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" stroke-opacity="0.85" filter="url(#auf-${h})"/>
    <path d="M22,48 Q48,74 74,44 T100,68" fill="none" stroke="url(#aurwave-${h})" stroke-width="2.2" stroke-linecap="round" stroke-opacity="0.75" filter="url(#auf-${h})"/>
    <g filter="url(#auf-${h})">${particles}</g>
    <circle cx="60" cy="60" r="10" fill="#ffffff" fill-opacity="0.95" filter="url(#auf-${h})"/>
    <line x1="48" y1="60" x2="72" y2="60" stroke="#06b6d4" stroke-width="1.8" stroke-linecap="round"/>
    <line x1="60" y1="48" x2="60" y2="72" stroke="#ec4899" stroke-width="1.8" stroke-linecap="round"/>
    <circle cx="60" cy="60" r="3.5" fill="#ffffff"/>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

// 8. 量子跃迁 · 破晓之阵
export function renderQuantumSvg(h: number): string {
  const particles = generateParticleNodes(h, '#3b82f6', '#10b981', '#60a5fa');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
    <defs>
      <radialGradient id="qtg-${h}" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#3b82f6" stop-opacity="0.95"/>
        <stop offset="50%" stop-color="#1d4ed8" stop-opacity="0.6"/>
        <stop offset="85%" stop-color="#10b981" stop-opacity="0.3"/>
        <stop offset="100%" stop-color="#030712" stop-opacity="0"/>
      </radialGradient>
      <filter id="qtf-${h}" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="3.2" result="blur"/>
        <feMerge>
          <feMergeNode in="blur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <circle cx="60" cy="60" r="58" fill="#030712"/>
    <circle cx="60" cy="60" r="56" fill="url(#qtg-${h})"/>
    <circle cx="60" cy="60" r="44" fill="none" stroke="#60a5fa" stroke-width="1.4" stroke-dasharray="6 6" stroke-opacity="0.6"/>
    <ellipse cx="60" cy="60" rx="44" ry="17" fill="none" stroke="#10b981" stroke-width="2.2" stroke-opacity="0.8" transform="rotate(45 60 60)"/>
    <ellipse cx="60" cy="60" rx="44" ry="17" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-opacity="0.85" transform="rotate(-45 60 60)"/>
    <g filter="url(#qtf-${h})">${particles}</g>
    <circle cx="60" cy="60" r="12" fill="#ffffff" fill-opacity="0.95" filter="url(#qtf-${h})"/>
    <line x1="46" y1="60" x2="74" y2="60" stroke="#60a5fa" stroke-width="1.8" stroke-linecap="round"/>
    <line x1="60" y1="46" x2="60" y2="74" stroke="#34d399" stroke-width="1.8" stroke-linecap="round"/>
    <circle cx="60" cy="60" r="4.5" fill="#2563eb"/>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
