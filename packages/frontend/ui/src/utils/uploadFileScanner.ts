/**
 * uploadFileScanner.ts — 跨平台文件上传扫描与文件夹自动递归展开器
 * 支持：
 * 1. Web HTML5 DataTransferItemList / FileList 递归目录解包
 * 2. Tauri v2 桌面原生路径（文件或文件夹）深度递归扫描与 File 包装
 * 严格遵循 docs/guides/page-modular.md（单文件 ≤ 300 行）。
 */

/** 校验文件名是否匹配 accept 规则 */
export function isFileAccepted(filename: string, accept?: string): boolean {
  if (!accept || accept.trim() === '' || accept === '*/*') return true;
  const lower = filename.toLowerCase();
  const acceptList = accept.split(',').map((s) => s.trim().toLowerCase());
  return acceptList.some((pat) => {
    if (pat.startsWith('.')) return lower.endsWith(pat);
    if (pat.endsWith('/*')) {
      const prefix = pat.replace('/*', '');
      if (prefix === 'image') return /\.(png|jpg|jpeg|webp|gif|bmp|svg)$/i.test(lower);
    }
    return lower.endsWith(pat);
  });
}

interface NativeFsDriver {
  stat: ((path: string) => Promise<{ isDirectory?: boolean; isFile?: boolean } | null>) | null;
  readDir: (path: string) => Promise<Array<{ name: string; isDirectory?: boolean; isFile?: boolean }>>;
  readFile: (path: string) => Promise<Uint8Array>;
}

async function getNativeFsDriver(): Promise<NativeFsDriver | null> {
  // 1. 优先直接通过 Tauri 核心 IPC invoke 底层 plugin:fs（免受 Vite mock 或缓存拦截）
  try {
    const { invoke } = await import('@tauri-apps/api/core');
    if (typeof invoke === 'function' && typeof window !== 'undefined' && (window as any).__TAURI_INTERNALS__) {
      return {
        stat: async (p: string) => {
          try {
            return await invoke<any>('plugin:fs|stat', { path: p });
          } catch {
            return null;
          }
        },
        readDir: async (p: string) => await invoke<any[]>('plugin:fs|read_dir', { path: p }),
        readFile: async (p: string) => {
          const arr = await invoke<any>('plugin:fs|read_file', { path: p });
          return arr instanceof ArrayBuffer ? new Uint8Array(arr) : Uint8Array.from(arr);
        },
      };
    }
  } catch {}

  // 2. 备用通过 @tauri-apps/plugin-fs 模块
  try {
    const fs = await import('@tauri-apps/plugin-fs').catch(() => ({} as any));
    if (typeof fs.readDir === 'function' && typeof fs.readFile === 'function') {
      return {
        stat: typeof fs.stat === 'function' ? (p: string) => fs.stat(p).catch(() => null) : null,
        readDir: (p: string) => fs.readDir(p),
        readFile: (p: string) => fs.readFile(p),
      };
    }
  } catch {}

  return null;
}

/** 将本地磁盘物理路径转为 Web File 对象（跨平台兼容 Tauri v2 原生拖拽） */
export async function nativePathToFile(filePath: string): Promise<File | null> {
  const name = filePath.split(/[/\\]/).pop() || 'file';

  try {
    const driver = await getNativeFsDriver();
    if (driver) {
      const bytes = await driver.readFile(filePath);
      if (bytes && bytes.byteLength > 0) {
        return new File([bytes], name, { type: 'application/octet-stream' });
      }
    }
  } catch {}

  try {
    const { convertFileSrc } = await import('@tauri-apps/api/core').catch(() => ({} as any));
    if (typeof convertFileSrc === 'function') {
      const assetUrl = convertFileSrc(filePath);
      const res = await fetch(assetUrl);
      if (res.ok) {
        const blob = await res.blob();
        return new File([blob], name, { type: blob.type || 'application/octet-stream' });
      }
    }
  } catch {}

  return null;
}

/** 从原生路径递归收集所有文件（自动展开目录） */
export async function collectFilesFromNativePaths(
  paths: string[],
  accept?: string,
  onFileFound?: (count: number, currentName: string) => void
): Promise<File[]> {
  const result: File[] = [];
  const driver = await getNativeFsDriver();

  for (const rawPath of paths) {
    if (!rawPath || rawPath.trim() === '') continue;

    let isDirectory = false;
    let isFile = false;

    if (driver) {
      try {
        if (driver.stat) {
          const info = await driver.stat(rawPath);
          if (info?.isDirectory) isDirectory = true;
          else if (info?.isFile) isFile = true;
        }

        // 如果 stat 无法确诊，尝试用 readDir 探测是否为目录
        if (!isDirectory && !isFile) {
          try {
            const testEntries = await driver.readDir(rawPath);
            if (Array.isArray(testEntries)) {
              isDirectory = true;
            }
          } catch {
            isFile = true;
          }
        }

        if (isDirectory) {
          // 遇到文件夹：深度递归扫描内部全部子文件
          const scanDir = async (dir: string) => {
            const entries = await driver.readDir(dir).catch(() => []);
            for (const entry of entries) {
              if (entry.name.startsWith('.') || entry.name === 'Thumbs.db') continue;
              const sep = dir.includes('\\') ? '\\' : '/';
              const childPath = `${dir.replace(/[/\\]+$/, '')}${sep}${entry.name}`;
              if (entry.isDirectory) {
                await scanDir(childPath);
              } else if (entry.isFile !== false && isFileAccepted(entry.name, accept)) {
                try {
                  const content = await driver.readFile(childPath);
                  result.push(new File([content], entry.name, { type: 'application/octet-stream' }));
                  onFileFound?.(result.length, entry.name);
                } catch {}
              }
            }
          };
          await scanDir(rawPath);
          continue;
        } else if (isFile) {
          const name = rawPath.split(/[/\\]/).pop() || 'file';
          if (isFileAccepted(name, accept)) {
            const content = await driver.readFile(rawPath);
            result.push(new File([content], name, { type: 'application/octet-stream' }));
            onFileFound?.(result.length, name);
          }
          continue;
        }
      } catch (e) {
        console.warn('[@xmcore/ui uploadFileScanner] 原生驱动收集异常:', e);
      }
    }

    // 只有在路径不是目录且包含拓展名时才降级单文件提取，避免将文件夹错误当成文件拉取
    if (!isDirectory) {
      const baseName = rawPath.split(/[/\\]/).pop() || '';
      if (baseName.includes('.') && isFileAccepted(baseName, accept)) {
        const single = await nativePathToFile(rawPath);
        if (single && single.size > 0) {
          result.push(single);
          onFileFound?.(result.length, single.name);
        }
      }
    }
  }

  return result;
}

/** 从 HTML5 DOM 拖拽 DataTransferItemList 递归解包文件夹和文件 */
export async function scanFilesFromDataTransfer(
  items: DataTransferItemList | null | undefined,
  fallbackFiles: FileList | null | undefined,
  onFileFound?: (count: number, currentName: string) => void
): Promise<File[]> {
  if (!items || items.length === 0) {
    return Array.from(fallbackFiles || []);
  }
  const fileList: File[] = [];
  const queue: any[] = [];
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (item.kind === 'file') {
      const entry = (item as any).webkitGetAsEntry ? (item as any).webkitGetAsEntry() : null;
      if (entry) {
        queue.push(entry);
      } else {
        const f = item.getAsFile();
        if (f) {
          fileList.push(f);
          onFileFound?.(fileList.length, f.name);
        }
      }
    }
  }
  if (queue.length === 0) {
    return Array.from(fallbackFiles || []);
  }
  while (queue.length > 0) {
    const entry = queue.shift();
    if (entry.isFile) {
      await new Promise<void>((resolve) => {
        entry.file(
          (file: File) => {
            if (!file.name.startsWith('.') && file.name !== 'Thumbs.db' && file.size > 0) {
              fileList.push(file);
              onFileFound?.(fileList.length, file.name);
            }
            resolve();
          },
          () => resolve()
        );
      });
    } else if (entry.isDirectory) {
      const dirReader = entry.createReader();
      const entries = await new Promise<any[]>((resolve) => {
        dirReader.readEntries((results: any[]) => resolve(results || []), () => resolve([]));
      });
      for (const child of entries) {
        queue.push(child);
      }
    }
  }
  return fileList.length > 0 ? fileList : Array.from(fallbackFiles || []);
}
