/// 跨端路径存在性批量检测工具（纯函数 + Tauri IPC 降级）
import { isTauri } from './environment';

const VIRTUAL_MEDIA_URI_RE = /^(https?:|data:|blob:|asset:|stream:|xmstream:)/i;

/** 判断路径是否为本地物理路径（排除 HTTP/Blob/Data 等虚拟或网络地址） */
export function isLocalFilePath(path: string): boolean {
  const p = (path || '').trim();
  return Boolean(p) && !VIRTUAL_MEDIA_URI_RE.test(p);
}

/**
 * 批量检测本地路径列表是否存在于磁盘（网络流与非 Tauri 环境默认视为有效，避免误判）。
 * 优先调用 Tauri 原生批量命令 `check_paths_exist`，不可用时自动降级到 `check_file_exists`。
 */
export async function checkPathsExist(paths: string[]): Promise<Record<string, boolean>> {
  const result: Record<string, boolean> = {};
  const uniqueLocal: string[] = [];
  const seen = new Set<string>();

  for (const raw of paths) {
    if (!raw) continue;
    if (!isLocalFilePath(raw)) {
      result[raw] = true;
      continue;
    }
    if (!seen.has(raw)) {
      seen.add(raw);
      uniqueLocal.push(raw);
    }
  }

  if (uniqueLocal.length === 0) return result;

  if (!isTauri()) {
    for (const p of uniqueLocal) result[p] = true;
    return result;
  }

  try {
    // @ts-expect-error @xmcore/utils 为纯函数层，@tauri-apps/api 由宿主端提供
    const { invoke } = (await import('@tauri-apps/api/core')) as {
      invoke: <T>(cmd: string, args?: Record<string, unknown>) => Promise<T>;
    };
    try {
      const flags = await invoke<boolean[]>('check_paths_exist', { paths: uniqueLocal });
      if (Array.isArray(flags) && flags.length === uniqueLocal.length) {
        for (let i = 0; i < uniqueLocal.length; i++) {
          result[uniqueLocal[i]] = flags[i] !== false;
        }
        return result;
      }
    } catch {
      // 降级逐条调用 check_file_exists
    }

    const checks = await Promise.all(
      uniqueLocal.map(async (p) => {
        try {
          const exists = await invoke<boolean>('check_file_exists', { path: p });
          return exists !== false;
        } catch {
          return true;
        }
      }),
    );
    for (let i = 0; i < uniqueLocal.length; i++) {
      result[uniqueLocal[i]] = checks[i];
    }
    return result;
  } catch {
    for (const p of uniqueLocal) result[p] = true;
    return result;
  }
}

/**
 * 检测单个本地文件或目录是否存在于磁盘
 */
export async function checkPathExists(path: string): Promise<boolean> {
  if (!path) return false;
  const map = await checkPathsExist([path]);
  return map[path] !== false;
}
