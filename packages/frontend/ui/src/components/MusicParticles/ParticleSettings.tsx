import { Show, type JSX } from '../../utils/solidCompat';
import { CurveOptionPopover } from '../CurveOptionPopover';
import { CurveButton } from '../CurveButton';
import { ParticleEffectType } from './types';

// 强制 UnoCSS 编译器静态提取全量 32 种真实存在的 Carbon 图标类名
const _iconSafeguard = [
  'i-carbon-shuffle', 'i-carbon-text-link-analysis', 'i-carbon-rocket', 'i-carbon-wave-direction', 'i-carbon-growth',
  'i-carbon-favorite', 'i-carbon-rain-drop', 'i-carbon-sprout', 'i-carbon-connect', 'i-carbon-flash', 'i-carbon-fire',
  'i-carbon-center-to-fit', 'i-carbon-clean', 'i-carbon-renew', 'i-carbon-send', 'i-carbon-haze',
  'i-carbon-sun', 'i-carbon-arrow-right', 'i-carbon-circle-dash', 'i-carbon-moon', 'i-carbon-download',
  'i-carbon-close', 'i-carbon-code', 'i-carbon-radar', 'i-carbon-data-vis-4', 'i-carbon-activity',
  'i-carbon-brightness-contrast', 'i-carbon-direction-straight-right', 'i-carbon-gem', 'i-carbon-lasso',
  'i-carbon-center-circle', 'i-carbon-meter', 'i-carbon-color-palette', 'i-carbon-cube', 'i-carbon-cube-view',
];

const PARTICLE_EFFECTS = [
  { value: 'random', label: '随机循环', icon: 'i-carbon-renew' },
  { value: 'love_heartbeat', label: '怦然心动爱心', icon: 'i-carbon-favorite' },
  { value: 'dreamy_bubbles', label: '梦幻琉璃泡泡', icon: 'i-carbon-circle-dash' },
  { value: 'hexa_orbit_gravity', label: '六芒星轨引力诗篇', icon: 'i-carbon-lasso' },
  { value: 'lyric_singularity', label: '歌词引力爆燃', icon: 'i-carbon-text-link-analysis' },
  { value: 'hyper_warp', label: '超时空曲速跃迁', icon: 'i-carbon-rocket' },
  { value: 'deepsea_jellyfish', label: '深海幻光水母', icon: 'i-carbon-wave-direction' },
  { value: 'crystal_butterfly', label: '琉璃幻蝶羽翼', icon: 'i-carbon-growth' },
  { value: 'cherry_blossom', label: '落樱绯雨', icon: 'i-carbon-rain-drop' },
  { value: 'golden_autumn', label: '黄金枫叶落羽', icon: 'i-carbon-sprout' },
  { value: 'quantum_fusion', label: '量子核聚变裂变', icon: 'i-carbon-connect' },
  { value: 'lightning_storm', label: '雷暴闪电网阵', icon: 'i-carbon-flash' },
  { value: 'phoenix_flame', label: '涅槃凤羽火羽', icon: 'i-carbon-fire' },
  { value: 'supernova_shock', label: '超新星恒星坍缩', icon: 'i-carbon-center-to-fit' },
  { value: 'magic_astrolabe', label: '符文魔法星芒阵', icon: 'i-carbon-clean' },
  { value: 'orbit', label: '黑胶星环', icon: 'i-carbon-renew' },
  { value: 'fountain', label: '音律喷泉', icon: 'i-carbon-send' },
  { value: 'aurora', label: '极光流光', icon: 'i-carbon-haze' },
  { value: 'explode', label: '超新星爆破', icon: 'i-carbon-sun' },
  { value: 'meteor', label: '飞梭流星雨', icon: 'i-carbon-arrow-right' },
  { value: 'wave', label: '声呐涟漪', icon: 'i-carbon-circle-dash' },
  { value: 'fireflies', label: '夜光萤火虫', icon: 'i-carbon-moon' },
  { value: 'vortex', label: '星云黑洞', icon: 'i-carbon-download' },
  { value: 'snow', label: '音符冬雪', icon: 'i-carbon-close' },
  { value: 'spark', label: '电石火花', icon: 'i-carbon-code' },
  { value: 'plasma_halo', label: '量子电浆光环', icon: 'i-carbon-radar' },
  { value: 'hologram_matrix', label: '赛博全息网阵', icon: 'i-carbon-data-vis-4' },
  { value: 'superstring_vibe', label: '超弦琴弦共振', icon: 'i-carbon-activity' },
  { value: 'solar_flare', label: '日冕耀斑爆发', icon: 'i-carbon-brightness-contrast' },
  { value: 'quantum_tunnel', label: '时空曲率跃迁', icon: 'i-carbon-direction-straight-right' },
  { value: 'crystal_shatter', label: '璀璨晶钻迸射', icon: 'i-carbon-gem' },
  { value: 'nebula_ribbon', label: '星河流光丝带', icon: 'i-carbon-lasso' },
  { value: 'cosmic_dust', label: '暗物质引力透镜', icon: 'i-carbon-center-circle' },
  { value: 'pulse_sonar', label: '超重低音冲击波', icon: 'i-carbon-meter' },
  { value: 'prism_rainbow', label: '棱镜霓虹光谱', icon: 'i-carbon-color-palette' },
] as const;

export interface ParticleSettingsProps {
  particleEffect: string;
  onParticleEffectChange: (effect: ParticleEffectType) => void;
  isMobile?: boolean;
  compact?: boolean;
  children: JSX.Element;
  colors?: string[];
  show3DToggle?: boolean;
  enable3D?: boolean;
  on3DToggleChange?: (enable: boolean) => void;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function ParticleSettings(props: ParticleSettingsProps) {
  const header = () => (
    <Show when={props.show3DToggle}>
      <CurveButton
        noShift={true}
        delay={0}
        active={!!props.enable3D}
        colors={props.colors}
        btnWidth="100%"
        onClick={() => props.on3DToggleChange?.(!props.enable3D)}
      >
        <span class={`${props.enable3D ? 'i-carbon-cube' : 'i-carbon-cube-view'} text-base shrink-0`} />
        <span class="truncate text-xs font-semibold tracking-wide">
          {props.enable3D ? '3D 电唱机: 已开启' : '3D 电唱机: 已关闭'}
        </span>
      </CurveButton>
    </Show>
  );

  return (
    <CurveOptionPopover
      options={PARTICLE_EFFECTS}
      value={props.particleEffect}
      onChange={(val) => props.onParticleEffectChange(val as ParticleEffectType)}
      columns={4}
      colors={props.colors}
      open={props.open}
      onOpenChange={props.onOpenChange}
      isMobile={props.isMobile}
      compact={props.compact}
      headerSlot={header()}
      closeOnChange={false}
    >
      {props.children}
    </CurveOptionPopover>
  );
}
