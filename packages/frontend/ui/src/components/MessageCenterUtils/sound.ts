import type { SoundType } from './types';

// 声音合成器 (Web Audio API) — 大厂高品质规范设计
let pendingSound: SoundType | null = null;
let globalAudioContext: AudioContext | null = null;
let lastPlayTime = 0;
const SOUND_COALESCE_INTERVAL = 500; // 500毫秒节流阀，同一秒超高频消息只“叮”一声，防止轰炸与破音

function getAudioContext(): AudioContext | null {
  if (globalAudioContext && globalAudioContext.state !== 'closed') return globalAudioContext;
  const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
  if (!AudioContextClass) return null;
  try {
    globalAudioContext = new AudioContextClass();
  } catch {
    return null;
  }
  return globalAudioContext;
}

function playTone(ctx: AudioContext, type: OscillatorType, freq: number, start: number, dur: number, vol: number, freqEnd?: number, detune = 0) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (detune) osc.detune.setValueAtTime(detune, start);
  if (freqEnd !== undefined) osc.frequency.exponentialRampToValueAtTime(freqEnd, start + dur);
  gain.gain.setValueAtTime(vol, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + dur);
}

function triggerSound(ctx: AudioContext, type: SoundType) {
  const now = ctx.currentTime;
  if (type === 'crystal') {
    playTone(ctx, 'sine', 1500, now, 0.15, 0.2, 1000);
  } else if (type === 'whistle') {
    playTone(ctx, 'triangle', 800, now, 0.2, 0.15, 1200);
  } else if (type === 'bell') {
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => playTone(ctx, 'sine', freq, now, 0.6, 0.08, undefined, idx * 4));
  } else {
    [0, 0.12].forEach((delay) => playTone(ctx, 'sine', 880, now + delay, 0.08, 0.15));
  }
}

export function playNotificationSound(type: SoundType) {
  if (type === 'none') return;

  const nowMs = Date.now();
  // 1. 大厂频控保护：500ms 内的多条连续消息直接合并，只播放一次提示音
  if (nowMs - lastPlayTime < SOUND_COALESCE_INTERVAL) {
    return;
  }

  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    
    lastPlayTime = nowMs;

    // 如果浏览器 Autoplay Policy 拦截，ctx.state 会是 'suspended'
    if (ctx.state === 'suspended') {
      pendingSound = type;
      const resumeCtx = () => {
        ctx.resume().then(() => {
          if (pendingSound) {
            triggerSound(ctx, pendingSound);
            pendingSound = null;
          }
          window.removeEventListener('click', resumeCtx);
          window.removeEventListener('keydown', resumeCtx);
        }).catch(e => console.warn('[MessageCenter] 恢复 AudioContext 失败:', e));
      };
      window.addEventListener('click', resumeCtx, { once: true });
      window.addEventListener('keydown', resumeCtx, { once: true });
      return;
    }
    
    // 2. 复音重叠（Polyphony）：支持多个新消息音效和谐混音重叠播放，而不掐断或引起破音
    triggerSound(ctx, type);
  } catch (e) {
    console.warn('[MessageCenter] 播放声音失败:', e);
  }
}

// 检查免打扰状态
export function isDndActive(): boolean {
  const dndEnabled = localStorage.getItem('xm_message_dnd_enabled') === 'true';
  if (!dndEnabled) return false;
  
  const start = localStorage.getItem('xm_message_dnd_start') || '22:00';
  const end = localStorage.getItem('xm_message_dnd_end') || '08:00';
  
  const now = new Date();
  const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  
  if (start <= end) {
    return currentTime >= start && currentTime <= end;
  } else {
    return currentTime >= start || currentTime <= end;
  }
}
