import { createSignal, createMemo, createEffect, onCleanup, untrack } from '../../utils/solidCompat';
import { PlayerControlBar } from '../PlayerControlBar';
import { useStoredVolume } from '../../hooks/useStoredVolume';
import { isSilkOrVoiceFile, resolveVoiceToPlayableUrl } from './silkHelper';
import { previewPlayerToolButtons } from './previewPlayerTools';
import { splitWithFixedRight } from '../VideoPlayer/videoWideBalance';
import type { FilePreviewAction } from './types';

export interface FilePreviewAudioPlayerProps {
  url: string;
  coverUrl?: string;
  filename: string;
  hasMultiple?: boolean;
  canPrev?: boolean;
  canNext?: boolean;
  onPrev?: () => void;
  onNext?: () => void;
  onCopyLink?: () => void;
  onDownload?: () => void;
  onOpenNative?: () => void;
  onLocate?: () => void;
  actions?: FilePreviewAction[];
  /** 桌面唱片会话 id，与素材 id 对齐 */
  playbackKey?: string;
}

/**
 * FilePreviewAudioPlayer — 文件预览专属母带级播放控制台
 * 支持微信语音 (.silk / .slk / .aud / .amr) 无感转码播放与全格式高保真母带级视听。
 * 遵循 docs/guides/page-modular.md 单文件 ≤ 300 行死锁红线。
 */
export function FilePreviewAudioPlayer(props: FilePreviewAudioPlayerProps) {
  const [isPlaying, setIsPlaying] = createSignal(false);
  const [currentTime, setCurrentTime] = createSignal(0);
  const [duration, setDuration] = createSignal(0);
  const [progress, setProgress] = createSignal(0);
  const { volume, isMuted, setVolume: setVolumeState, toggleMute: toggleStoredMute } = useStoredVolume();
  const [isFavorite, setIsFavorite] = createSignal(false);
  const [playMode, setPlayMode] = createSignal<'single' | 'loop' | 'random' | 'sequence'>('single');

  let audioPlayer: HTMLAudioElement | null = null;
  let activeToken = 0;

  const isVoice = createMemo(() => isSilkOrVoiceFile(props.filename || props.url));

  const cleanTitle = createMemo(() => {
    return (props.filename || (isVoice() ? '微信语音' : '原声音频'))
      .replace(/\.(mp3|wav|m4a|aac|flac|ogg|mp4|webm|silk|slk|aud|amr|speex)$/i, '')
      .trim();
  });

  const stopAndCleanupAudio = () => {
    if (audioPlayer) {
      audioPlayer.pause();
      audioPlayer.src = '';
      audioPlayer.onplay = null;
      audioPlayer.onpause = null;
      audioPlayer.ontimeupdate = null;
      audioPlayer.onloadedmetadata = null;
      audioPlayer.onended = null;
      audioPlayer.onerror = null;
      audioPlayer = null;
    }
  };

  createEffect(
    () => props.url,
    (targetUrl) => {
      const currentToken = ++activeToken;
      stopAndCleanupAudio();
      setIsPlaying(false);
      setCurrentTime(0);
      setProgress(0);
      setDuration(0);

      if (!targetUrl) return;

      void resolveVoiceToPlayableUrl(targetUrl, props.filename).then((resolved) => {
        if (currentToken !== activeToken || !resolved?.playableUrl) return;

        if (resolved.duration && resolved.duration > 0) {
          setDuration(resolved.duration);
        }

        const player = new Audio(resolved.playableUrl);
        audioPlayer = player;
        player.volume = untrack(() => (isMuted() ? 0 : volume()));
        player.loop = untrack(() => playMode() === 'single');

        player.onplay = () => setIsPlaying(true);
        player.onpause = () => setIsPlaying(false);
        player.ontimeupdate = () => {
          const cur = player.currentTime || 0;
          const dur = player.duration || duration() || 0;
          setCurrentTime(cur);
          if (dur > 0) {
            setDuration(dur);
            setProgress(Math.min(1, Math.max(0, cur / dur)));
          }
        };
        player.onloadedmetadata = () => {
          if (player.duration && !isNaN(player.duration)) {
            setDuration(player.duration);
          }
        };
        player.onended = () => {
          if (playMode() === 'single') {
            player.currentTime = 0;
            player.play().catch(() => {});
            setIsPlaying(true);
          } else {
            setIsPlaying(false);
            if (props.canNext && props.onNext) props.onNext();
          }
        };
        player.onerror = () => setIsPlaying(false);

        // 默认开窗秒开自动试听
        player.play().catch(() => setIsPlaying(false));
      });
    }
  );

  onCleanup(stopAndCleanupAudio);
  const stopForCluster = () => {
    audioPlayer?.pause();
    setIsPlaying(false);
  };
  window.addEventListener('xm-cluster-audio-stop', stopForCluster);
  onCleanup(() => window.removeEventListener('xm-cluster-audio-stop', stopForCluster));

  const handleTogglePlay = () => {
    if (!audioPlayer) return;
    if (isPlaying()) {
      audioPlayer.pause();
    } else {
      audioPlayer.play().catch(() => {});
    }
  };

  const handleSeek = (pct: number) => {
    if (!audioPlayer) return;
    const dur = audioPlayer.duration || duration();
    if (dur > 0) {
      const target = Math.max(0, Math.min(dur, pct * dur));
      audioPlayer.currentTime = target;
      setCurrentTime(target);
      setProgress(pct);
    }
  };

  const handleVolumeChange = (vol: number) => {
    setVolumeState(vol);
    if (audioPlayer) audioPlayer.volume = isMuted() ? 0 : volume();
  };

  const handleToggleMute = () => {
    toggleStoredMute();
    if (audioPlayer) audioPlayer.volume = isMuted() ? 0 : volume();
  };

  const handleTogglePlayMode = () => {
    const modes: ('single' | 'loop' | 'random' | 'sequence')[] = ['single', 'loop', 'random', 'sequence'];
    const next = modes[(modes.indexOf(playMode()) + 1) % modes.length];
    setPlayMode(next);
    if (audioPlayer) audioPlayer.loop = next === 'single';
  };

  const handleToggleFavorite = () => setIsFavorite(!isFavorite());

  const toolSides = createMemo(() => {
    const buttons = previewPlayerToolButtons({
      tone: 'light',
      filename: props.filename,
      url: props.url,
      onCopyLink: props.onCopyLink,
      onLocate: props.onLocate,
      onOpenNative: props.onOpenNative,
      onDownload: props.onDownload,
      actions: props.actions,
    });
    // 右侧音量已经占 1 个，其余按钮摊开后左右总数最多差 1
    return splitWithFixedRight(buttons, 1);
  });

  return (
    <div class="w-full flex-1 min-h-0 flex flex-col justify-center items-center select-none overflow-hidden px-3 sm:px-6">
      <div class="w-full">
        <PlayerControlBar
          theme="light"
          isStandalone={true}
          title={cleanTitle()}
          artist={isVoice() ? '微信语音' : '完整原声'}
          coverUrl={props.coverUrl}
          currentWaveText={`${cleanTitle()} · ${isVoice() ? '微信语音' : '完整原声'}`}
          showWaveLyric={true}
          isPlaying={isPlaying()}
          currentTime={currentTime()}
          duration={duration()}
          progress={progress()}
          volume={volume()}
          isMuted={isMuted()}
          playMode={playMode()}
          isFavorite={isFavorite()}
          onTogglePlay={handleTogglePlay}
          onSeek={handleSeek}
          onPrev={() => { if (props.canPrev) props.onPrev?.(); }}
          onNext={() => { if (props.canNext) props.onNext?.(); }}
          onVolumeChange={handleVolumeChange}
          onToggleMute={handleToggleMute}
          onTogglePlayMode={handleTogglePlayMode}
          onToggleFavorite={handleToggleFavorite}
          enableParticles={true}
          detachId={props.playbackKey || props.url}
          leftSection={
            <div class="flex items-center gap-2 min-w-0 max-w-full">
              <div class="min-w-0">
                <div class="text-sm font-semibold truncate leading-tight text-gray-800">{cleanTitle()}</div>
                <div class="text-xs truncate leading-tight mt-0.5 text-gray-500">{isVoice() ? '微信语音' : '完整原声'}</div>
              </div>
              <div class="flex items-center gap-0.5 shrink-0">{toolSides()[0]}</div>
            </div>
          }
          extraTools={<div class="flex items-center gap-0.5 shrink-0">{toolSides()[1]}</div>}
        />
      </div>
    </div>
  );
}

export default FilePreviewAudioPlayer;
