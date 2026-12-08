/** 播放模式切换与角标提示 */
export type VideoPlayMode = 'single' | 'loop' | 'random' | 'sequence';

const MODE_ORDER: VideoPlayMode[] = ['single', 'loop', 'random', 'sequence'];
const MODE_LABELS: Record<string, string> = {
  single: '单片循环',
  loop: '列表循环',
  random: '随机播放',
  sequence: '顺序播放',
};

export function cyclePlayMode(cur: VideoPlayMode): VideoPlayMode {
  return MODE_ORDER[(MODE_ORDER.indexOf(cur) + 1) % MODE_ORDER.length];
}

export function playModeNoticeLabel(mode: VideoPlayMode): string {
  return MODE_LABELS[mode] || mode;
}
