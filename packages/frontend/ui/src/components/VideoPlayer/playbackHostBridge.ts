/** 可选 Tauri 宿主背光同步（失败时前端 CSS brightness 兜底） */
let hostAvailable: boolean | null = null;

async function tauriInvoke<T>(cmd: string, args: Record<string, unknown>): Promise<T | null> {
  try {
    const core = await import('@tauri-apps/api/core');
    return (await core.invoke(cmd, args)) as T;
  } catch {
    return null;
  }
}

export async function probePlaybackHostBrightness(): Promise<boolean> {
  if (hostAvailable != null) return hostAvailable;
  const v = await tauriInvoke<number>('playback_get_brightness', {});
  hostAvailable = v != null && Number.isFinite(v);
  return hostAvailable;
}

export async function readHostPlaybackBrightness(): Promise<number | null> {
  const v = await tauriInvoke<number>('playback_get_brightness', {});
  return v != null && Number.isFinite(v) ? v : null;
}

export async function writeHostPlaybackBrightness(level: number): Promise<void> {
  await tauriInvoke<void>('playback_set_brightness', { level });
}