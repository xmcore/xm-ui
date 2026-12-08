/**
 * archiveLoader.ts — 纯前端零依赖 ZIP 压缩包元数据解析与单文件即时流式解压中枢
 *
 * 利用原生 DataView 与 DecompressionStream 实现毫秒级文件树解析与内存无解压穿透预览。
 * 严格遵守 AGENTS.md 单文件 ≤ 300 行红线。
 */

export interface ArchiveEntry {
  path: string;
  name: string;
  size: number;
  compressedSize: number;
  isDir: boolean;
  modified?: string;
  compressionMethod: number;
  localHeaderOffset: number;
  category: 'image' | 'video' | 'audio' | 'text' | 'pdf' | 'office' | 'archive' | 'other';
  iconClass: string;
}

export interface ArchiveSummary {
  entries: ArchiveEntry[];
  totalFiles: number;
  totalDirs: number;
  totalUncompressedSize: number;
  totalCompressedSize: number;
  compressionRatio: string;
}

export function formatBytes(bytes: number): string {
  if (bytes <= 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${(bytes / Math.pow(k, i)).toFixed(i === 0 ? 0 : 1)} ${sizes[i]}`;
}

function parseDosDateTime(dosDate: number, dosTime: number): string {
  const year = ((dosDate >> 9) & 0x7f) + 1980;
  const month = String((dosDate >> 5) & 0x0f).padStart(2, '0');
  const day = String(dosDate & 0x1f).padStart(2, '0');
  const hour = String((dosTime >> 11) & 0x1f).padStart(2, '0');
  const minute = String((dosTime >> 5) & 0x3f).padStart(2, '0');
  return `${year}-${month}-${day} ${hour}:${minute}`;
}

export function resolveEntryCategory(name: string, isDir: boolean): {
  category: ArchiveEntry['category'];
  iconClass: string;
} {
  if (isDir) return { category: 'other', iconClass: 'i-carbon-folder text-amber-400' };
  const ext = (name.split('.').pop() || '').toLowerCase();

  if (['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'bmp', 'ico'].includes(ext)) {
    return { category: 'image', iconClass: 'i-carbon-image text-emerald-400' };
  }
  if (['mp4', 'mkv', 'avi', 'mov', 'webm'].includes(ext)) {
    return { category: 'video', iconClass: 'i-carbon-video text-purple-400' };
  }
  if (['mp3', 'wav', 'ogg', 'aac', 'flac', 'm4a', 'silk', 'slk', 'amr'].includes(ext)) {
    return { category: 'audio', iconClass: 'i-carbon-volume-up text-pink-400' };
  }
  if (ext === 'pdf') {
    return { category: 'pdf', iconClass: 'i-carbon-document-pdf text-rose-500' };
  }
  if (['docx', 'doc'].includes(ext)) {
    return { category: 'office', iconClass: 'i-carbon-document-word-processor text-blue-400' };
  }
  if (['xlsx', 'xls', 'csv'].includes(ext)) {
    return { category: 'office', iconClass: 'i-carbon-spreadsheet text-emerald-500' };
  }
  if (['pptx', 'ppt'].includes(ext)) {
    return { category: 'office', iconClass: 'i-carbon-presentation-file text-amber-500' };
  }
  if (['txt', 'md', 'json', 'js', 'ts', 'jsx', 'tsx', 'py', 'rs', 'go', 'html', 'css', 'log', 'yaml', 'yml', 'xml'].includes(ext)) {
    return { category: 'text', iconClass: 'i-carbon-code text-cyan-400' };
  }
  if (['zip', 'rar', '7z', 'tar', 'gz'].includes(ext)) {
    return { category: 'archive', iconClass: 'i-carbon-zip text-yellow-400' };
  }
  return { category: 'other', iconClass: 'i-carbon-document text-gray-300' };
}

function getMimeType(name: string): string {
  const ext = (name.split('.').pop() || '').toLowerCase();
  const map: Record<string, string> = {
    png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif',
    webp: 'image/webp', svg: 'image/svg+xml', pdf: 'application/pdf',
    mp4: 'video/mp4', webm: 'video/webm', mp3: 'audio/mpeg', wav: 'audio/wav',
    txt: 'text/plain;charset=utf-8', md: 'text/markdown;charset=utf-8',
    json: 'application/json', js: 'text/javascript', ts: 'text/plain',
    html: 'text/html', css: 'text/css', xml: 'text/xml',
    docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  };
  return map[ext] || 'application/octet-stream';
}

/**
 * 解析 ZIP 压缩包元数据目录树
 */
export async function parseZipArchive(buffer: ArrayBuffer): Promise<ArchiveSummary> {
  const bytes = new Uint8Array(buffer);
  const dataView = new DataView(buffer);
  const entries: ArchiveEntry[] = [];

  // 1. 优先从尾部扫描 End of Central Directory (EOCD, 0x06054b50)
  let eocdOffset = -1;
  const maxScan = Math.min(bytes.length, 65557);
  for (let i = bytes.length - 22; i >= bytes.length - maxScan; i--) {
    if (dataView.getUint32(i, true) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }

  if (eocdOffset >= 0) {
    const cdCount = dataView.getUint16(eocdOffset + 10, true);
    let cdOffset = dataView.getUint32(eocdOffset + 16, true);

    for (let i = 0; i < cdCount && cdOffset + 46 <= bytes.length; i++) {
      if (dataView.getUint32(cdOffset, true) !== 0x02014b50) break;
      const method = dataView.getUint16(cdOffset + 10, true);
      const dosTime = dataView.getUint16(cdOffset + 12, true);
      const dosDate = dataView.getUint16(cdOffset + 14, true);
      const compSize = dataView.getUint32(cdOffset + 20, true);
      const uncompSize = dataView.getUint32(cdOffset + 24, true);
      const nameLen = dataView.getUint16(cdOffset + 28, true);
      const extraLen = dataView.getUint16(cdOffset + 30, true);
      const commentLen = dataView.getUint16(cdOffset + 32, true);
      const localOffset = dataView.getUint32(cdOffset + 42, true);

      const nameBytes = bytes.subarray(cdOffset + 46, cdOffset + 46 + nameLen);
      const path = new TextDecoder('utf-8').decode(nameBytes);
      const isDir = path.endsWith('/') || (uncompSize === 0 && compSize === 0 && path.endsWith('/'));
      const cleanPath = path.replace(/\/+$/, '');
      const name = cleanPath.split('/').pop() || cleanPath;

      const { category, iconClass } = resolveEntryCategory(name, isDir);
      entries.push({
        path,
        name: isDir ? `${name}/` : name,
        size: uncompSize,
        compressedSize: compSize,
        isDir,
        modified: parseDosDateTime(dosDate, dosTime),
        compressionMethod: method,
        localHeaderOffset: localOffset,
        category,
        iconClass,
      });

      cdOffset += 46 + nameLen + extraLen + commentLen;
    }
  } else {
    // 2. 容错通路：正向扫描 Local File Headers (0x04034b50)
    let offset = 0;
    while (offset + 30 <= bytes.length) {
      if (dataView.getUint32(offset, true) !== 0x04034b50) break;
      const method = dataView.getUint16(offset + 8, true);
      const dosTime = dataView.getUint16(offset + 10, true);
      const dosDate = dataView.getUint16(offset + 12, true);
      const compSize = dataView.getUint32(offset + 18, true);
      const uncompSize = dataView.getUint32(offset + 22, true);
      const nameLen = dataView.getUint16(offset + 26, true);
      const extraLen = dataView.getUint16(offset + 28, true);

      const nameStart = offset + 30;
      const path = new TextDecoder('utf-8').decode(bytes.subarray(nameStart, nameStart + nameLen));
      const isDir = path.endsWith('/');
      const cleanPath = path.replace(/\/+$/, '');
      const name = cleanPath.split('/').pop() || cleanPath;

      const { category, iconClass } = resolveEntryCategory(name, isDir);
      entries.push({
        path,
        name: isDir ? `${name}/` : name,
        size: uncompSize,
        compressedSize: compSize,
        isDir,
        modified: parseDosDateTime(dosDate, dosTime),
        compressionMethod: method,
        localHeaderOffset: offset,
        category,
        iconClass,
      });

      offset = nameStart + nameLen + extraLen + compSize;
    }
  }

  let totalFiles = 0;
  let totalDirs = 0;
  let totalUncomp = 0;
  let totalComp = 0;

  for (const item of entries) {
    if (item.isDir) {
      totalDirs++;
    } else {
      totalFiles++;
      totalUncomp += item.size;
      totalComp += item.compressedSize;
    }
  }

  const ratio = totalUncomp > 0 ? `${Math.round((1 - totalComp / totalUncomp) * 100)}%` : '0%';

  return {
    entries,
    totalFiles,
    totalDirs,
    totalUncompressedSize: totalUncomp,
    totalCompressedSize: totalComp,
    compressionRatio: ratio,
  };
}

/**
 * 提取压缩包中单文件的二进制 Blob
 */
export async function extractZipEntryBlob(
  buffer: ArrayBuffer,
  entry: ArchiveEntry
): Promise<Blob | null> {
  if (entry.isDir) return null;
  const bytes = new Uint8Array(buffer);
  const dataView = new DataView(buffer);
  const offset = entry.localHeaderOffset;

  if (offset + 30 > bytes.length || dataView.getUint32(offset, true) !== 0x04034b50) {
    return null;
  }

  const nameLen = dataView.getUint16(offset + 26, true);
  const extraLen = dataView.getUint16(offset + 28, true);
  const dataStart = offset + 30 + nameLen + extraLen;
  const rawData = bytes.subarray(dataStart, dataStart + entry.compressedSize);
  const mime = getMimeType(entry.name);

  // 1. 未压缩直接存储
  if (entry.compressionMethod === 0) {
    return new Blob([rawData], { type: mime });
  }

  // 2. Deflate 解压缩
  if (entry.compressionMethod === 8) {
    try {
      const ds = new DecompressionStream('deflate-raw');
      const stream = new Response(rawData).body?.pipeThrough(ds);
      if (!stream) return null;
      const decompressed = await new Response(stream).arrayBuffer();
      return new Blob([decompressed], { type: mime });
    } catch (e) {
      console.warn('[archiveLoader] 解压文件失败:', entry.path, e);
      return null;
    }
  }

  return null;
}
