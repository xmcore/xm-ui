export function generateParticleNodes(h: number, primaryColor: string, secondaryColor: string, accentColor: string): string {
  let nodes = '';
  // 按照黄金角分布生成 24 颗高密度光粒子，还原 60FPS 粒子云团氛围
  for (let i = 0; i < 24; i++) {
    const angle = (i * 2.399963) + ((h % 100) * 0.0628);
    const dist = 12 + (((i * 19 + (h >> 2)) % 36));
    const cx = (60 + Math.cos(angle) * dist).toFixed(1);
    const cy = (60 + Math.sin(angle) * dist).toFixed(1);
    const r = (1.2 + ((i * 7 + h) % 24) * 0.1).toFixed(1);

    let color = primaryColor;
    if (i % 4 === 1) color = secondaryColor;
    else if (i % 4 === 2) color = accentColor;
    else if (i % 4 === 3) color = '#ffffff';

    const opacity = (0.45 + ((i * 13 + (h >> 3)) % 55) * 0.01).toFixed(2);
    nodes += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${color}" fill-opacity="${opacity}"/>`;
  }
  return nodes;
}

// 1. 曜金锦鲤 · 金红流光涡旋与跃金粒子
export function renderKoiSvg(h: number): string {
  const particles = generateParticleNodes(h, '#f59e0b', '#ef4444', '#fef08a');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
    <defs>
      <radialGradient id="kg1-${h}" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#fbbf24" stop-opacity="0.95"/>
        <stop offset="45%" stop-color="#f59e0b" stop-opacity="0.75"/>
        <stop offset="85%" stop-color="#ef4444" stop-opacity="0.4"/>
        <stop offset="100%" stop-color="#09090b" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="kcore-${h}" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="50%" stop-color="#fde047" stop-opacity="0.8"/>
        <stop offset="100%" stop-color="#f59e0b" stop-opacity="0"/>
      </radialGradient>
      <filter id="kf-${h}" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="3" result="blur"/>
        <feMerge>
          <feMergeNode in="blur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <circle cx="60" cy="60" r="58" fill="#09090b"/>
    <circle cx="60" cy="60" r="56" fill="url(#kg1-${h})"/>
    <circle cx="60" cy="60" r="44" fill="none" stroke="#f59e0b" stroke-width="1.4" stroke-dasharray="8 6" stroke-opacity="0.45"/>
    <circle cx="60" cy="60" r="32" fill="none" stroke="#ef4444" stroke-width="1.6" stroke-dasharray="4 8" stroke-opacity="0.5"/>
    <path d="M30,72 C42,94 76,88 88,64 C96,48 84,30 64,32 C46,34 36,54 52,68 C64,78 78,70 80,56" fill="none" stroke="#fef08a" stroke-width="2.2" stroke-linecap="round" stroke-opacity="0.85" filter="url(#kf-${h})"/>
    <g filter="url(#kf-${h})">${particles}</g>
    <circle cx="60" cy="60" r="11" fill="url(#kcore-${h})"/>
    <line x1="48" y1="60" x2="72" y2="60" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" stroke-opacity="0.85"/>
    <line x1="60" y1="48" x2="60" y2="72" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" stroke-opacity="0.85"/>
    <circle cx="60" cy="60" r="3.5" fill="#ffffff"/>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

// 2. 禅意木鱼 · 空灵碧波同心环
export function renderZenSvg(h: number): string {
  const particles = generateParticleNodes(h, '#10b981', '#06b6d4', '#a7f3d0');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
    <defs>
      <radialGradient id="zg-${h}" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#34d399" stop-opacity="0.9"/>
        <stop offset="50%" stop-color="#10b981" stop-opacity="0.6"/>
        <stop offset="85%" stop-color="#064e3b" stop-opacity="0.3"/>
        <stop offset="100%" stop-color="#022c22" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="zcore-${h}" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="60%" stop-color="#a7f3d0" stop-opacity="0.75"/>
        <stop offset="100%" stop-color="#10b981" stop-opacity="0"/>
      </radialGradient>
      <filter id="zf-${h}" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="3" result="blur"/>
        <feMerge>
          <feMergeNode in="blur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <circle cx="60" cy="60" r="58" fill="#022c22"/>
    <circle cx="60" cy="60" r="56" fill="url(#zg-${h})"/>
    <circle cx="60" cy="60" r="46" fill="none" stroke="#34d399" stroke-width="1.4" stroke-dasharray="4 6" stroke-opacity="0.45"/>
    <circle cx="60" cy="60" r="34" fill="none" stroke="#6ee7b7" stroke-width="1.8" stroke-dasharray="8 6" stroke-opacity="0.65"/>
    <circle cx="60" cy="60" r="22" fill="none" stroke="#a7f3d0" stroke-width="2.2" stroke-opacity="0.8"/>
    <g filter="url(#zf-${h})">${particles}</g>
    <circle cx="60" cy="60" r="10" fill="url(#zcore-${h})"/>
    <circle cx="60" cy="60" r="4" fill="#ffffff"/>
    <circle cx="60" cy="22" r="2.5" fill="#a7f3d0" fill-opacity="0.9"/>
    <circle cx="60" cy="98" r="2.5" fill="#a7f3d0" fill-opacity="0.9"/>
    <circle cx="22" cy="60" r="2.5" fill="#a7f3d0" fill-opacity="0.9"/>
    <circle cx="98" cy="60" r="2.5" fill="#a7f3d0" fill-opacity="0.9"/>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

// 3. 极客破界 · 赛博等离子双螺旋回路
export function renderCyberSvg(h: number): string {
  const particles = generateParticleNodes(h, '#8b5cf6', '#3b82f6', '#ec4899');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
    <defs>
      <radialGradient id="cyg-${h}" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#a855f7" stop-opacity="0.95"/>
        <stop offset="50%" stop-color="#6366f1" stop-opacity="0.6"/>
        <stop offset="85%" stop-color="#3b82f6" stop-opacity="0.3"/>
        <stop offset="100%" stop-color="#09090b" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="cyl-${h}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#38bdf8"/>
        <stop offset="50%" stop-color="#c084fc"/>
        <stop offset="100%" stop-color="#ec4899"/>
      </linearGradient>
      <filter id="cyf-${h}" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="3.5" result="blur"/>
        <feMerge>
          <feMergeNode in="blur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <circle cx="60" cy="60" r="58" fill="#09090b"/>
    <circle cx="60" cy="60" r="56" fill="url(#cyg-${h})"/>
    <circle cx="60" cy="60" r="45" fill="none" stroke="#c084fc" stroke-width="1.4" stroke-dasharray="8 6" stroke-opacity="0.5"/>
    <ellipse cx="60" cy="60" rx="44" ry="20" fill="none" stroke="url(#cyl-${h})" stroke-width="2.2" stroke-opacity="0.85" transform="rotate(-30 60 60)"/>
    <ellipse cx="60" cy="60" rx="44" ry="20" fill="none" stroke="#38bdf8" stroke-width="1.8" stroke-dasharray="6 6" stroke-opacity="0.75" transform="rotate(30 60 60)"/>
    <g filter="url(#cyf-${h})">${particles}</g>
    <circle cx="60" cy="60" r="11" fill="#ffffff" fill-opacity="0.95" filter="url(#cyf-${h})"/>
    <line x1="47" y1="60" x2="73" y2="60" stroke="#38bdf8" stroke-width="1.8" stroke-linecap="round"/>
    <line x1="60" y1="47" x2="60" y2="73" stroke="#ec4899" stroke-width="1.8" stroke-linecap="round"/>
    <circle cx="60" cy="60" r="4.5" fill="#8b5cf6"/>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

// 4. 治愈猫猫 · 恒温陪伴 (37℃柔粉暖金呼吸粒子生命体)
export function renderHealingSvg(h: number): string {
  const particles = generateParticleNodes(h, '#ec4899', '#fbbf24', '#fbcfe8');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
    <defs>
      <radialGradient id="hg-${h}" cx="48%" cy="48%" r="52%">
        <stop offset="0%" stop-color="#f472b6" stop-opacity="0.95"/>
        <stop offset="50%" stop-color="#fb7185" stop-opacity="0.7"/>
        <stop offset="85%" stop-color="#fbbf24" stop-opacity="0.35"/>
        <stop offset="100%" stop-color="#1c1017" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="hcore-${h}" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="50%" stop-color="#fde047" stop-opacity="0.8"/>
        <stop offset="100%" stop-color="#f472b6" stop-opacity="0"/>
      </radialGradient>
      <filter id="hf-${h}" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="3.5" result="blur"/>
        <feMerge>
          <feMergeNode in="blur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <circle cx="60" cy="60" r="58" fill="#1c1017"/>
    <circle cx="60" cy="60" r="56" fill="url(#hg-${h})"/>
    <circle cx="60" cy="60" r="44" fill="none" stroke="#fbcfe8" stroke-width="1.6" stroke-dasharray="6 8" stroke-opacity="0.55"/>
    <circle cx="60" cy="60" r="30" fill="none" stroke="#fef08a" stroke-width="2" stroke-opacity="0.65"/>
    <g filter="url(#hf-${h})">${particles}</g>
    <circle cx="60" cy="60" r="11" fill="url(#hcore-${h})"/>
    <circle cx="60" cy="60" r="4.5" fill="#f43f5e"/>
    <circle cx="60" cy="60" r="2" fill="#ffffff"/>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
