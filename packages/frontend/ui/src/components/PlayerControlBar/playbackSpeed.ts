/** 全生态默认播放倍速档位 */
export const DEFAULT_PLAYBACK_SPEEDS = [0.5, 0.75, 1.0, 1.25, 1.5, 2.0, 3.0] as const;

/** 播放器底栏 Popover 内容区内边距（卡片底色由 Popover 默认浅色主题提供） */
export const PLAYER_POPOVER_PANEL_CLASS = 'p-1.5 min-w-[88px]';

/** @deprecated 使用 PLAYER_POPOVER_PANEL_CLASS */
export const PLAYER_DARK_POPOVER_CLASS = PLAYER_POPOVER_PANEL_CLASS;

export function formatPlaybackSpeedLabel(speed: number): string {
    const rounded = Math.round(speed * 100) / 100;
    const text = Number.isInteger(rounded) ? String(rounded) : String(rounded);
    return `${text}x`;
}
