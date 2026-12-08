import type { InputProps } from './Input.helpers';

export interface InputIpSegmentProps extends InputProps {
  /**
   * 预设常用局域网网段列表
   */
  ipPresets?: string[];
}

export const DEFAULT_IP_PRESETS = [
  '192.168.1',
  '192.168.0',
  '192.168.31',
  '192.168.50',
  '192.168.2',
  '10.0.0',
  '172.16.0',
];

export function parseIpParts(raw: string): [string, string, string, string] {
  if (!raw) return ['', '', '', ''];
  const parts = raw.split('.');
  return [
    (parts[0] || '').slice(0, 3),
    (parts[1] || '').slice(0, 3),
    (parts[2] || '').slice(0, 3),
    (parts[3] || '').slice(0, 3),
  ];
}
