/**
 * silkHelper.ts — 微信 Silk v3 / AMR 语音文件探测、时长解析与本地转码调度中枢
 *
 * 遵循 docs/guides/page-modular.md 单文件 ≤ 300 行死锁红线。
 */

import { formatAudioUrl } from '../WechatChatMessageList/wechatVoicePlayer';

export interface SilkVoiceMeta {
  isSilk: boolean;
  durationSeconds: number;
  frameCount: number;
}

/**
 * 判断是否为微信语音格式 (.silk / .slk / .aud / .amr)
 */
export function isSilkOrVoiceFile(nameOrUrl: string): boolean {
  if (!nameOrUrl) return false;
  const lower = nameOrUrl.toLowerCase();
  return (
    lower.endsWith('.silk') ||
    lower.endsWith('.slk') ||
    lower.endsWith('.aud') ||
    lower.endsWith('.amr') ||
    lower.includes('/chat/media/voice_') ||
    lower.includes('voice_')
  );
}

/**
 * 解析微信 SILK 二进制数据中的帧数并精确计算时长（秒）
 * 标准 SILK_V3 每帧固定 20 毫秒
 */
export function parseSilkVoiceMeta(rawBytes: Uint8Array): SilkVoiceMeta {
  if (rawBytes.length === 0) {
    return { isSilk: false, durationSeconds: 0, frameCount: 0 };
  }

  // 1. 剔除腾讯私有 0x02 包装前缀
  const payload = rawBytes[0] === 0x02 ? rawBytes.subarray(1) : rawBytes;

  // 2. 检查 #!SILK_V3 魔数 (ASCII: [35, 33, 83, 73, 76, 75, 95, 86, 51])
  const magic = [0x23, 0x21, 0x53, 0x49, 0x4c, 0x4b, 0x5f, 0x56, 0x33];
  let isSilk = true;
  for (let i = 0; i < magic.length; i++) {
    if (payload[i] !== magic[i]) {
      isSilk = false;
      break;
    }
  }

  let offset = isSilk ? magic.length : 0;
  let frameCount = 0;

  // 3. 统计 20ms 音频帧
  while (offset + 2 <= payload.length) {
    const frameSize = payload[offset] | (payload[offset + 1] << 8);
    offset += 2;
    if (frameSize === 0 || offset + frameSize > payload.length) break;
    offset += frameSize;
    frameCount++;
  }

  const durationMs = frameCount * 20;
  const durationSeconds = durationMs > 0 ? Math.max(1, Math.round(durationMs / 1000)) : 1;

  return {
    isSilk: isSilk || frameCount > 0,
    durationSeconds,
    frameCount,
  };
}

/**
 * 尝试通过本地后端 API (/api/chat/media/resolve_voice) 将微信语音转码为可播放的 WAV URL
 */
export async function resolveVoiceToPlayableUrl(
  url: string,
  filename?: string
): Promise<{ playableUrl: string; duration?: number } | null> {
  const target = (filename || url || '').toLowerCase();

  // 若本来就是可直接播放的 wav/mp3/m4a 等，直接规整地址返回
  if (
    target.endsWith('.wav') ||
    target.endsWith('.mp3') ||
    target.endsWith('.m4a') ||
    target.endsWith('.aac') ||
    target.endsWith('.ogg') ||
    target.endsWith('.flac')
  ) {
    return { playableUrl: formatAudioUrl(url) };
  }

  // 从文件名或 URL 中提取 voice_id / svr_id
  const match = target.match(/(?:voice_|voiceid_|svrid_)?([a-zA-Z0-9_-]+)(?:\.silk|\.slk|\.aud|\.amr)?/);
  const voiceId = match ? match[1] : '';

  try {
    const query = voiceId ? `?voice_id=${encodeURIComponent(voiceId)}` : '';
    const res = await fetch(formatAudioUrl(`/api/chat/media/resolve_voice${query}`));
    if (res.ok) {
      const data = await res.json();
      if (data && data.url) {
        return {
          playableUrl: formatAudioUrl(data.url),
          duration: data.duration ? parseInt(data.duration, 10) : undefined,
        };
      }
    }
  } catch (e) {
    console.warn('[silkHelper] 本地语音转码接口未响应，回退默认流:', e);
  }

  return { playableUrl: formatAudioUrl(url) };
}
