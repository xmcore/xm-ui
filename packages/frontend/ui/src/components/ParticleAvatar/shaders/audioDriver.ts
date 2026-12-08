/**
 * audioDriver.ts — 音画共鸣频域分析与生物节律驱动器
 * 支持外部播放器（如 某内部产品 / Web Audio API）流接入，静默时优雅切换为 BPM 60 生物心跳节律
 */

export interface AudioMetrics {
  bass: number;        // 低频 (20~250Hz): 驱动宏观膨胀、冲击波与引力张力
  mid: number;         // 中频 (250~4kHz): 驱动全息色散、彩虹波长偏移与流体湍流
  treble: number;      // 高频 (4k~20kHz): 驱动金属微米级反光辉光与刻面电弧
  beatPulse: number;   // 瞬态打击脉冲 (0..1)
}

export type AudioSourceCallback = () => Partial<AudioMetrics> | null;

let externalAudioSource: AudioSourceCallback | null = null;

/**
 * 注册全局外部音频数据源（如 某内部产品 播放器实时频域分析器）
 */
export function registerAudioSource(source: AudioSourceCallback): () => void {
  externalAudioSource = source;
  return () => {
    if (externalAudioSource === source) {
      externalAudioSource = null;
    }
  };
}

// 平滑包络滤波器状态
let smoothedBass = 0;
let smoothedMid = 0;
let smoothedTreble = 0;
let smoothedBeat = 0;

/**
 * 获取当前帧的归一化音频参数 [bass, mid, treble, beatPulse] (0..1)
 */
export function getAudioMetrics(
  timeSec: number,
  sensitivity = 1.0,
  enabled = true
): [number, number, number, number] {
  if (!enabled) {
    // 禁用时快速衰减归零
    smoothedBass *= 0.85;
    smoothedMid *= 0.85;
    smoothedTreble *= 0.85;
    smoothedBeat *= 0.85;
    return [smoothedBass, smoothedMid, smoothedTreble, smoothedBeat];
  }

  let rawBass = 0;
  let rawMid = 0;
  let rawTreble = 0;
  let rawBeat = 0;

  // 1. 尝试从外部真实播放器采样
  let hasRealAudio = false;
  if (externalAudioSource) {
    try {
      const data = externalAudioSource();
      if (data && ((data.bass ?? 0) > 0.02 || (data.mid ?? 0) > 0.02 || (data.treble ?? 0) > 0.02)) {
        rawBass = (data.bass ?? 0) * sensitivity;
        rawMid = (data.mid ?? 0) * sensitivity;
        rawTreble = (data.treble ?? 0) * sensitivity;
        rawBeat = (data.beatPulse ?? 0) * sensitivity;
        hasRealAudio = true;
      }
    } catch {
      // 容错降级
    }
  }

  // 1.5 尝试从全局跨包音频频域管道采样 (如 某内部产品 原生播放器流)
  if (!hasRealAudio && typeof window !== 'undefined' && typeof (window as any).__XM_GET_AUDIO_FREQUENCY__ === 'function') {
    try {
      const freq: Uint8Array = (window as any).__XM_GET_AUDIO_FREQUENCY__();
      if (freq && freq.length >= 64 && (freq[0] > 0 || freq[8] > 0)) {
        let bSum = 0;
        for (let i = 0; i < 16; i++) bSum += freq[i];
        rawBass = (bSum / (16 * 255)) * sensitivity;

        let mSum = 0;
        for (let i = 16; i < 64; i++) mSum += freq[i];
        rawMid = (mSum / (48 * 255)) * sensitivity;

        let tSum = 0;
        const maxLen = Math.min(128, freq.length);
        for (let i = 64; i < maxLen; i++) tSum += freq[i];
        rawTreble = (tSum / ((maxLen - 64) * 255)) * sensitivity;

        rawBeat = rawBass > 0.45 ? (rawBass - 0.45) * 1.8 : 0;
        hasRealAudio = true;
      }
    } catch {
      // 降级使用仿生节律
    }
  }

  // 2. 无外部真实音频流时，切换为仿生心率与呼吸节律 (BPM 60 仿真生命体)
  if (!hasRealAudio) {
    const cycle = timeSec % 1.0; // 1秒 1 次呼吸心跳 (BPM 60)
    
    // Lub-Dub 双相心跳冲击波
    const t1 = Math.max(0, cycle - 0.0);
    const pulse1 = Math.exp(-t1 * 16.0) * 0.55;
    
    const t2 = Math.max(0, cycle - 0.22);
    const pulse2 = Math.exp(-t2 * 20.0) * 0.35;
    
    const heartbeat = pulse1 + pulse2;
    const breathe = Math.sin(timeSec * 1.5) * 0.15 + 0.15;

    rawBass = (heartbeat + breathe * 0.5) * sensitivity;
    rawMid = (Math.sin(timeSec * 2.8) * 0.2 + 0.2 + heartbeat * 0.3) * sensitivity;
    rawTreble = (Math.cos(timeSec * 4.2) * 0.15 + 0.15 + pulse1 * 0.4) * sensitivity;
    rawBeat = pulse1 * sensitivity;
  }

  // 3. 非线性包络平滑滤波 (快吸慢放 Attack 0.35 / Release 0.08)
  const attack = 0.35;
  const release = 0.08;

  smoothedBass += (rawBass - smoothedBass) * (rawBass > smoothedBass ? attack : release);
  smoothedMid += (rawMid - smoothedMid) * (rawMid > smoothedMid ? attack : release);
  smoothedTreble += (rawTreble - smoothedTreble) * (rawTreble > smoothedTreble ? attack : release);
  smoothedBeat += (rawBeat - smoothedBeat) * (rawBeat > smoothedBeat ? attack : release);

  return [
    Math.min(1.0, Math.max(0.0, smoothedBass)),
    Math.min(1.0, Math.max(0.0, smoothedMid)),
    Math.min(1.0, Math.max(0.0, smoothedTreble)),
    Math.min(1.0, Math.max(0.0, smoothedBeat)),
  ];
}
