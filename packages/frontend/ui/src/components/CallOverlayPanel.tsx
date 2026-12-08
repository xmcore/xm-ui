import { Component, Show } from 'solid-js';
import { Avatar } from './Avatar';
import { Button } from './Button';
import { IconButton } from './IconButton';
import { Dialog } from './Dialog';

export type CallStatus = 'idle' | 'ringing' | 'incoming' | 'connected' | 'ended';

export interface CallOverlayPanelProps {
  open: boolean;
  minimized?: boolean;
  onToggleMinimize?: () => void;
  peerName: string;
  peerAvatar?: string;
  callType: 'audio' | 'video';
  status: CallStatus;
  durationSec?: number;
  muted?: boolean;
  cameraOff?: boolean;
  speakerOn?: boolean;
  onToggleMute?: () => void;
  onToggleCamera?: () => void;
  onToggleSpeaker?: () => void;
  onAccept?: () => void;
  onReject?: () => void;
  onHangup?: () => void;
  localVideoRef?: (el: HTMLVideoElement) => void;
  remoteVideoRef?: (el: HTMLVideoElement) => void;
}

function formatDuration(sec = 0): string {
  const m = Math.floor(sec / 60).toString().padStart(2, '0');
  const s = Math.floor(sec % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

export const CallOverlayPanel: Component<CallOverlayPanelProps> = (props) => {
  const statusLabel = () => {
    if (props.status === 'ringing') return '正在呼叫对方...';
    if (props.status === 'incoming') return `邀请你进行${props.callType === 'video' ? '视频' : '语音'}通话`;
    if (props.status === 'connected') return formatDuration(props.durationSec);
    return '通话已结束';
  };

  return (
    <>
      {/* 最小化悬浮胶囊 */}
      <Show when={props.open && props.minimized}>
        <div
          role="button"
          onClick={() => props.onToggleMinimize?.()}
          class="fixed top-16 right-6 z-50 px-3 py-2 rounded-xl bg-white border border-slate-200 shadow-lg flex items-center gap-2.5 cursor-pointer hover:border-[var(--brand)] transition-colors"
        >
          <span class="w-2.5 h-2.5 rounded-full bg-[var(--brand)] animate-pulse" />
          <Avatar src={props.peerAvatar} name={props.peerName} size={28} shape="square" />
          <div class="flex flex-col">
            <span class="text-xs font-medium text-slate-800 max-w-[100px] truncate">{props.peerName}</span>
            <span class="text-[11px] text-[var(--brand)]">{statusLabel()}</span>
          </div>
          <IconButton
            icon="i-carbon-phone-off"
            size="xs"
            variant="solid"
            class="!bg-rose-500 !text-white"
            onClick={(e) => { e.stopPropagation(); props.onHangup?.(); }}
          />
        </div>
      </Show>

      {/* 标准桌面三段式通话工作台 Dialog */}
      <Dialog
        open={props.open && !props.minimized}
        onClose={() => props.onToggleMinimize?.()}
        title={props.callType === 'video' ? '视频通话' : '语音通话'}
        width="560px"
        hideFooterBorder={true}
      >
        <div class="relative flex flex-col items-center justify-center min-h-[340px] rounded-xl bg-slate-50 border border-slate-100 overflow-hidden p-6 gap-4">
          <Show when={props.callType === 'video' && props.status === 'connected'}>
            <video
              ref={props.remoteVideoRef}
              autoplay
              playsinline
              class="absolute inset-0 w-full h-full object-cover bg-slate-900"
            />
            <video
              ref={props.localVideoRef}
              autoplay
              muted
              playsinline
              class="absolute bottom-3 right-3 w-28 h-36 object-cover rounded-lg border-2 border-white shadow-md bg-slate-800"
            />
          </Show>

          <Show when={props.callType !== 'video' || props.status !== 'connected'}>
            <Avatar src={props.peerAvatar} name={props.peerName} size={76} shape="square" />
            <div class="text-center">
              <div class="text-base font-semibold text-slate-800">{props.peerName}</div>
              <div class="text-xs text-[var(--brand)] mt-1 font-medium">{statusLabel()}</div>
            </div>
          </Show>

          <div class="relative z-10 mt-auto flex items-center gap-3 pt-4">
            <Show
              when={props.status === 'incoming'}
              fallback={
                <>
                  <IconButton
                    icon={props.muted ? 'i-carbon-microphone-off' : 'i-carbon-microphone'}
                    size="md"
                    variant={props.muted ? 'solid' : 'outline'}
                    tooltip={props.muted ? '取消静音' : '静音'}
                    onClick={() => props.onToggleMute?.()}
                  />
                  <Show when={props.callType === 'video'}>
                    <IconButton
                      icon={props.cameraOff ? 'i-carbon-video-off' : 'i-carbon-video'}
                      size="md"
                      variant={props.cameraOff ? 'solid' : 'outline'}
                      tooltip={props.cameraOff ? '开启摄像头' : '关闭摄像头'}
                      onClick={() => props.onToggleCamera?.()}
                    />
                  </Show>
                  <IconButton
                    icon="i-carbon-volume-up"
                    size="md"
                    variant={props.speakerOn ? 'brand-soft' : 'outline'}
                    tooltip="扬声器"
                    onClick={() => props.onToggleSpeaker?.()}
                  />
                  <Button
                    size="sm"
                    variant="primary"
                    class="!bg-rose-500 !border-rose-500 hover:!bg-rose-600"
                    onClick={() => props.onHangup?.()}
                  >
                    <span class="i-carbon-phone-off mr-1" />挂断
                  </Button>
                </>
              }
            >
              <Button
                size="sm"
                variant="outline"
                class="!text-rose-600 !border-rose-200"
                onClick={() => props.onReject?.()}
              >
                <span class="i-carbon-phone-off mr-1" />拒绝
              </Button>
              <Button size="sm" variant="primary" onClick={() => props.onAccept?.()}>
                <span class="i-carbon-phone mr-1" />接听
              </Button>
            </Show>
          </div>
        </div>
      </Dialog>
    </>
  );
};
