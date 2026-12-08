import type { JSX } from '../utils/solidCompat';
import { CurveOptionPopover, type CurveOptionItem } from './CurveOptionPopover';

export interface PlayModeSettingsProps {
  playMode: 'sequence' | 'loop' | 'random' | 'single';
  onPlayModeChange: (mode: 'sequence' | 'loop' | 'random' | 'single') => void;
  isMobile?: boolean;
  compact?: boolean;
  children: JSX.Element;
  /** 自适应封面提取出的色调渐变色组 */
  colors?: string[];
}

const PLAY_MODES: ReadonlyArray<CurveOptionItem<'sequence' | 'loop' | 'random' | 'single'>> = [
  { value: 'sequence', label: '顺序播放', icon: 'i-carbon-list' },
  { value: 'loop', label: '列表循环', icon: 'i-carbon-repeat' },
  { value: 'random', label: '随机播放', icon: 'i-carbon-shuffle' },
  { value: 'single', label: '单曲循环', icon: 'i-carbon-repeat-one' },
];

export function PlayModeSettings(props: PlayModeSettingsProps) {
  return (
    <CurveOptionPopover
      options={PLAY_MODES}
      value={props.playMode}
      onChange={props.onPlayModeChange}
      columns={2}
      colors={props.colors}
      isMobile={props.isMobile}
      compact={props.compact}
    >
      {props.children}
    </CurveOptionPopover>
  );
}

