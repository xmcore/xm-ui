import { createSignal, For, onSettled, Show } from 'solid-js';
import { Button } from '../Button';
import { IconButton } from '../IconButton';

export interface VoiceRecorderResult {
  blob: Blob;
  dataUrl: string;
  durationSec: number;
}

export interface VoiceRecorderBarProps {
  /** 最大录制时长（秒），默认 180 秒 */
  maxDurationSec?: number;
  /** 已有音频地址（回显/试听模式） */
  audioUrl?: string;
  /** 已有音频时长（秒） */
  durationSec?: number;
  /** 是否只读（仅试听不录制） */
  readonly?: boolean;
  /** 录制完成回调 */
  onRecorded?: (result: VoiceRecorderResult) => void;
  /** 清除录音回调 */
  onClear?: () => void;
  /** 错误提示回调 */
  onError?: (message: string) => void;
  /** 自定义类名 */
  class?: string;
}

const IDLE_BARS = [6, 10, 14, 18, 12, 16, 10, 8, 12, 6];

/**
 * 语音倾诉录制与试听条
 * 基于浏览器/WebView2 MediaRecorder 采集音频，配合品牌色声波律动与试听播放控制。
 */
export function VoiceRecorderBar(props: VoiceRecorderBarProps) {
  const [recording, setRecording] = createSignal(false);
  const [playing, setPlaying] = createSignal(false);
  const [elapsed, setElapsed] = createSignal(0);
  const [localUrl, setLocalUrl] = createSignal('');
  const [bars, setBars] = createSignal<number[]>(IDLE_BARS);

  let mediaRecorder: MediaRecorder | null = null;
  let mediaStream: MediaStream | null = null;
  let timerId = 0;
  let waveId = 0;
  let audioEl: HTMLAudioElement | null = null;
  let chunks: BlobPart[] = [];

  const activeUrl = () => localUrl() || props.audioUrl || '';
  const displaySec = () => (recording() ? elapsed() : (elapsed() || props.durationSec || 0));

  const cleanupMedia = () => {
    if (timerId) {
      window.clearInterval(timerId);
      timerId = 0;
    }
    if (waveId) {
      window.clearInterval(waveId);
      waveId = 0;
    }
    if (mediaStream) {
      mediaStream.getTracks().forEach((t) => t.stop());
      mediaStream = null;
    }
    if (audioEl) {
      audioEl.pause();
      audioEl = null;
    }
  };

  onSettled(() => {
    return () => {
      cleanupMedia();
      if (localUrl().startsWith('blob:')) URL.revokeObjectURL(localUrl());
    };
  });

  const startWave = () => {
    if (waveId) window.clearInterval(waveId);
    waveId = window.setInterval(() => {
      setBars(Array.from({ length: 10 }, () => Math.floor(Math.random() * 18) + 6));
    }, 120);
  };

  const stopWave = () => {
    if (waveId) {
      window.clearInterval(waveId);
      waveId = 0;
    }
    setBars(IDLE_BARS);
  };

  const stopRecording = () => {
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      mediaRecorder.stop();
    }
    if (timerId) {
      window.clearInterval(timerId);
      timerId = 0;
    }
    setRecording(false);
    stopWave();
  };

  const startRecording = async () => {
    if (props.readonly || recording()) return;
    if (!navigator.mediaDevices?.getUserMedia) {
      props.onError?.('当前环境不支持麦克风录音');
      return;
    }
    try {
      mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      chunks = [];
      mediaRecorder = new MediaRecorder(mediaStream);
      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: mediaRecorder?.mimeType || 'audio/webm' });
        const url = URL.createObjectURL(blob);
        if (localUrl().startsWith('blob:')) URL.revokeObjectURL(localUrl());
        setLocalUrl(url);
        const sec = Math.max(1, elapsed());
        const reader = new FileReader();
        reader.onloadend = () => {
          props.onRecorded?.({
            blob,
            dataUrl: typeof reader.result === 'string' ? reader.result : '',
            durationSec: sec,
          });
        };
        reader.readAsDataURL(blob);
        mediaStream?.getTracks().forEach((t) => t.stop());
        mediaStream = null;
      };

      setElapsed(0);
      setRecording(true);
      startWave();
      mediaRecorder.start();

      const maxSec = props.maxDurationSec ?? 180;
      timerId = window.setInterval(() => {
        setElapsed((prev) => {
          const next = prev + 1;
          if (next >= maxSec) stopRecording();
          return next;
        });
      }, 1000);
    } catch {
      props.onError?.('无法访问麦克风，请检查系统录音权限');
    }
  };

  const togglePlay = () => {
    const src = activeUrl();
    if (!src) return;
    if (playing() && audioEl) {
      audioEl.pause();
      setPlaying(false);
      stopWave();
      return;
    }
    audioEl = new Audio(src);
    audioEl.onended = () => {
      setPlaying(false);
      stopWave();
    };
    audioEl.onerror = () => {
      setPlaying(false);
      stopWave();
      props.onError?.('语音播放失败');
    };
    void audioEl.play();
    setPlaying(true);
    startWave();
  };

  const handleClear = () => {
    if (audioEl) {
      audioEl.pause();
      audioEl = null;
    }
    setPlaying(false);
    stopWave();
    if (localUrl().startsWith('blob:')) URL.revokeObjectURL(localUrl());
    setLocalUrl('');
    setElapsed(0);
    props.onClear?.();
  };

  const formatDuration = (sec: number) => {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <div
      class={[
        'w-full rounded-xl border border-gray-200 bg-white px-3 py-2 flex items-center justify-between gap-3',
        props.class,
      ]}
    >
      <div class="flex items-center gap-2.5 min-w-0 flex-1">
        <Show when={!props.readonly}>
          <Show
            when={!recording()}
            fallback={
              <Button size="sm" variant="primary" onClick={stopRecording}>
                <span class="i-carbon-stop-filled mr-1" />
                完成
              </Button>
            }
          >
            <Button size="sm" variant="soft" onClick={() => void startRecording()}>
              <span class="i-carbon-microphone mr-1" />
              {activeUrl() ? '重录' : '录一段心声'}
            </Button>
          </Show>
        </Show>

        <Show when={activeUrl() && !recording()}>
          <IconButton
            size="sm"
            variant="brand-soft"
            icon={playing() ? 'i-carbon-pause-filled' : 'i-carbon-play-filled'}
            title={playing() ? '暂停试听' : '试听录音'}
            onClick={togglePlay}
          />
        </Show>

        {/* 声波条 */}
        <div class="flex items-center gap-1 h-7 px-2 rounded-lg bg-[var(--brand-10)]">
          <For keyed={false} each={bars()}>
            {(h) => (
              <div
                class="w-1 rounded-full bg-[var(--brand)] transition-all duration-150"
                style={{ height: `${h()}px`, opacity: recording() || playing() ? '0.95' : '0.45' }}
              />
            )}
          </For>
        </div>

        <span class="text-xs font-mono text-gray-600 shrink-0">{formatDuration(displaySec())}</span>
      </div>

      <Show when={activeUrl() && !recording() && !props.readonly}>
        <IconButton
          size="sm"
          variant="ghost"
          icon="i-carbon-trash-can"
          title="清除语音"
          confirmTitle="确定清除这段语音吗？"
          confirmOkVariant="danger"
          onConfirm={handleClear}
        />
      </Show>
    </div>
  );
}
