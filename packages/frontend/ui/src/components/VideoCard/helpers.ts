/// VideoCard 辅助常量与路径解析工具
import { resolveTauriStreamUrl } from '@xmcore/utils';

export const VIDEO_CARD_FMT_COLOR: Record<string, string> = {
  mp4: 'var(--brand, #07c160)',
  mkv: '#10b981',
  avi: '#F59E0B',
  mov: '#34D399',
  flv: '#F87171',
  wmv: '#38BDF8',
  webm: '#34D399',
  rmvb: '#F472B6',
  ts: '#059669',
  m4v: 'var(--brand, #07c160)',
};

export function resolveVideoCardSource(filePath: string): string {
  return resolveTauriStreamUrl(filePath);
}
