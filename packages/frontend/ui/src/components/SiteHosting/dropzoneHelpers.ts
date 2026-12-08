import { formatBytes } from '../universalDownloadMeta';

export interface SiteBundleFileItem {
  path: string;
  size: number;
  file?: File;
}

export interface SiteBundleSummary {
  name: string;
  sourceType: 'folder' | 'zip' | 'html';
  fileCount: number;
  totalBytes: number;
  hasIndexHtml: boolean;
  entryFile: string | null;
  frameworkHint: 'Vite' | 'React' | 'Vue' | 'Solid' | 'Static';
  warnings: string[];
  files: SiteBundleFileItem[];
  rawZipFile?: File;
}

export function detectFramework(paths: string[]): SiteBundleSummary['frameworkHint'] {
  const joined = paths.join('\n').toLowerCase();
  if (joined.includes('vite') || /assets\/index-[a-z0-9_-]+\.js/.test(joined)) return 'Vite';
  if (joined.includes('solid')) return 'Solid';
  if (joined.includes('static/js/main.') || joined.includes('react')) return 'React';
  if (joined.includes('js/app.') || joined.includes('vue')) return 'Vue';
  return 'Static';
}

export function normalizeRelativePath(raw: string): string {
  const parts = raw.replace(/\\/g, '/').split('/').filter(Boolean);
  if (parts.length > 1) return parts.slice(1).join('/');
  return parts.join('/');
}

export async function readEntryFiles(entry: FileSystemEntry, prefix = ''): Promise<SiteBundleFileItem[]> {
  if (entry.isFile) {
    const fileEntry = entry as FileSystemFileEntry;
    const file = await new Promise<File>((resolve, reject) => fileEntry.file(resolve, reject));
    const rel = prefix ? `${prefix}/${file.name}` : file.name;
    return [{ path: rel, size: file.size, file }];
  }
  if (entry.isDirectory) {
    const dirEntry = entry as FileSystemDirectoryEntry;
    const reader = dirEntry.createReader();
    const entries = await new Promise<FileSystemEntry[]>((resolve, reject) => {
      const acc: FileSystemEntry[] = [];
      const readBatch = () => {
        reader.readEntries((batch) => {
          if (!batch.length) resolve(acc);
          else {
            acc.push(...batch);
            readBatch();
          }
        }, reject);
      };
      readBatch();
    });
    const nextPrefix = prefix ? `${prefix}/${entry.name}` : entry.name;
    const nested = await Promise.all(entries.map((child) => readEntryFiles(child, nextPrefix)));
    return nested.flat();
  }
  return [];
}

export function buildSummaryFromFiles(
  name: string,
  sourceType: SiteBundleSummary['sourceType'],
  items: SiteBundleFileItem[],
  maxSizeBytes: number,
  rawZipFile?: File
): SiteBundleSummary {
  const totalBytes = items.reduce((sum, f) => sum + f.size, 0);
  const paths = items.map((f) => f.path);
  const entry = paths.find((p) => p.toLowerCase() === 'index.html')
    ?? paths.find((p) => p.toLowerCase().endsWith('/index.html'))
    ?? (sourceType === 'html' ? paths[0] ?? null : null);
  const warnings: string[] = [];
  if (sourceType !== 'zip' && !entry) {
    warnings.push('未检测到 index.html 入口文件，发布后可能无法直接渲染首页');
  }
  if (totalBytes > maxSizeBytes) {
    warnings.push(`包体积 ${formatBytes(totalBytes)} 超出当前套餐上限 ${formatBytes(maxSizeBytes)}`);
  }
  if (items.length === 0) {
    warnings.push('未读取到有效静态文件');
  }
  return {
    name,
    sourceType,
    fileCount: items.length,
    totalBytes,
    hasIndexHtml: Boolean(entry),
    entryFile: entry,
    frameworkHint: detectFramework(paths),
    warnings,
    files: items,
    rawZipFile,
  };
}
