/// 播放倍速选择 — Popover 折叠档位（浅色主题，全生态复用）
import { For } from '../../utils/solidCompat';
import { useMobile } from '@xmcore/utils';
import { Popover } from '../Popover';
import { IconButton } from '../IconButton';
import { Button } from '../Button';
import {
    DEFAULT_PLAYBACK_SPEEDS,
    formatPlaybackSpeedLabel,
    PLAYER_POPOVER_PANEL_CLASS,
} from './playbackSpeed';

export interface PlaybackSpeedPickerProps {
    speed: number;
    onSpeedChange: (speed: number) => void;
    speeds?: readonly number[];
    placement?: 'top' | 'bottom';
    class?: string;
}

export function PlaybackSpeedPicker(props: PlaybackSpeedPickerProps) {
    const isMobile = useMobile();
    const list = () => props.speeds ?? DEFAULT_PLAYBACK_SPEEDS;
    const trigger = () => (isMobile() ? 'click' : 'hover') as 'click' | 'hover';

    const menu = () => (
        <div class="flex flex-col gap-0.5">
            <For keyed={false} each={[...list()]}>
                {(spd) => (
                    <Button
                        size="sm"
                        variant="ghost"
                        class={[
                            'w-full justify-center font-normal h-8 px-3 border-0 tabular-nums',
                            Math.abs(props.speed - spd) < 0.001
                                ? 'bg-[var(--brand-10)] !text-[var(--brand)] font-bold'
                                : 'hover:bg-[var(--bg-hover)] hover:!text-[var(--text-primary)]',
                        ]}
                        onClick={() => props.onSpeedChange(spd)}
                    >
                        {formatPlaybackSpeedLabel(spd)}
                    </Button>
                )}
            </For>
        </div>
    );

    const label = () => formatPlaybackSpeedLabel(props.speed);
    const shortLabel = () => label().length <= 3;

    return (
        <Popover
            trigger={trigger()}
            placement={props.placement ?? 'top'}
            showArrow={true}
            noPadding={true}
            popupClass={PLAYER_POPOVER_PANEL_CLASS}
            content={menu()}
        >
            <IconButton
                size="sm"
                variant="ghost"
                aria-label={`播放倍速 ${label()}`}
                class={`shrink-0 tabular-nums !h-7 !p-0 ${
                    shortLabel() ? '!w-7' : '!w-auto !min-w-7 !px-1'
                } ${
                    props.class ||
                    'text-[rgba(255,255,255,0.85)] hover:text-white hover:bg-[rgba(255,255,255,0.12)]'
                }`}
            >
                <span
                    class={`font-bold leading-none ${shortLabel() ? 'text-[13px]' : 'text-[11px]'}`}
                >
                    {label()}
                </span>
            </IconButton>
        </Popover>
    );
}
