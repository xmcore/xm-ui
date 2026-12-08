/**
 * officeLoader.ts — Office 文档 (Docx/Xlsx/CSV) 纯前端免依赖异步拉取与解压提取中枢
 *
 * 利用原生 DecompressionStream 在浏览器/WebView2 环境中实现零依赖秒级解压提取。
 * 支持内嵌图片 media 自动提取并转化为 Blob URL、结构化表格与大纲树。
 * 遵循 docs/guides/page-modular.md 单文件 ≤ 300 行死锁红线。
 */

async function decompressZipEntry(
  entryData: Uint8Array,
  compressionMethod: number
): Promise<Uint8Array | null> {
  if (compressionMethod === 0) return entryData;
  if (compressionMethod === 8) {
    try {
      const ds = new DecompressionStream('deflate-raw');
      const stream = new Response(entryData).body?.pipeThrough(ds);
      if (stream) {
        const ab = await new Response(stream).arrayBuffer();
        return new Uint8Array(ab);
      }
    } catch {
      return null;
    }
  }
  return null;
}

/**
 * 从 ZIP 二进制流中解压并提取指定相对路径的文件内容
 */
export async function extractFileFromZip(
  buffer: ArrayBuffer,
  targetPath: string
): Promise<string | null> {
  const bytes = new Uint8Array(buffer);
  const dataView = new DataView(buffer);
  let offset = 0;

  while (offset + 30 <= bytes.length) {
    if (dataView.getUint32(offset, true) !== 0x04034b50) break;

    const compressionMethod = dataView.getUint16(offset + 8, true);
    const compressedSize = dataView.getUint32(offset + 18, true);
    const fileNameLength = dataView.getUint16(offset + 26, true);
    const extraFieldLength = dataView.getUint16(offset + 28, true);

    const nameStart = offset + 30;
    const fileName = new TextDecoder('utf-8').decode(bytes.subarray(nameStart, nameStart + fileNameLength));
    const dataStart = nameStart + fileNameLength + extraFieldLength;
    const entryData = bytes.subarray(dataStart, dataStart + compressedSize);

    if (fileName.toLowerCase() === targetPath.toLowerCase()) {
      const decomp = await decompressZipEntry(entryData, compressionMethod);
      return decomp ? new TextDecoder('utf-8').decode(decomp) : null;
    }
    offset = dataStart + compressedSize;
  }
  return null;
}

/**
 * 全量解压 Docx 包结构（包括正文 document.xml、关系映射 document.xml.rels 与 word/media/ 下的所有图片素材）
 */
export async function extractDocxPackage(buffer: ArrayBuffer): Promise<{
  xmlStr: string | null;
  mediaMap: Map<string, string>;
}> {
  const bytes = new Uint8Array(buffer);
  const dataView = new DataView(buffer);
  let offset = 0;

  let docXmlStr: string | null = null;
  let relsXmlStr: string | null = null;
  const rawMedia = new Map<string, { data: Uint8Array; mime: string }>();

  while (offset + 30 <= bytes.length) {
    if (dataView.getUint32(offset, true) !== 0x04034b50) break;
    const compressionMethod = dataView.getUint16(offset + 8, true);
    const compressedSize = dataView.getUint32(offset + 18, true);
    const fileNameLength = dataView.getUint16(offset + 26, true);
    const extraFieldLength = dataView.getUint16(offset + 28, true);

    const nameStart = offset + 30;
    const fileName = new TextDecoder('utf-8').decode(bytes.subarray(nameStart, nameStart + fileNameLength));
    const dataStart = nameStart + fileNameLength + extraFieldLength;
    const entryData = bytes.subarray(dataStart, dataStart + compressedSize);

    const lower = fileName.toLowerCase();
    if (lower === 'word/document.xml') {
      const decomp = await decompressZipEntry(entryData, compressionMethod);
      if (decomp) docXmlStr = new TextDecoder('utf-8').decode(decomp);
    } else if (lower === 'word/_rels/document.xml.rels') {
      const decomp = await decompressZipEntry(entryData, compressionMethod);
      if (decomp) relsXmlStr = new TextDecoder('utf-8').decode(decomp);
    } else if (lower.startsWith('word/media/')) {
      const decomp = await decompressZipEntry(entryData, compressionMethod);
      if (decomp) {
        let mime = 'image/png';
        if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) mime = 'image/jpeg';
        else if (lower.endsWith('.webp')) mime = 'image/webp';
        else if (lower.endsWith('.gif')) mime = 'image/gif';
        else if (lower.endsWith('.svg')) mime = 'image/svg+xml';
        rawMedia.set(lower, { data: decomp, mime });
      }
    }
    offset = dataStart + compressedSize;
  }

  const relsMap = new Map<string, string>();
  if (relsXmlStr) {
    const relRegex = /<Relationship\s+[^>]*Id="([^"]+)"[^>]*Target="([^"]+)"/g;
    let match: RegExpExecArray | null;
    while ((match = relRegex.exec(relsXmlStr)) !== null) {
      const id = match[1];
      let target = match[2].replace(/\\/g, '/');
      if (!target.startsWith('word/')) target = 'word/' + target.replace(/^(\.\.\/)+/, '');
      relsMap.set(id, target.toLowerCase());
    }
  }

  const mediaMap = new Map<string, string>();
  for (const [rId, targetPath] of relsMap.entries()) {
    const media = rawMedia.get(targetPath);
    if (media && typeof URL !== 'undefined' && URL.createObjectURL) {
      const blob = new Blob([media.data], { type: media.mime });
      mediaMap.set(rId, URL.createObjectURL(blob));
    }
  }

  return { xmlStr: docXmlStr, mediaMap };
}

/**
 * 从 Word docx 的 word/document.xml 中提取结构化段落、层级标题、表格与内嵌配图
 */
export function extractDocxXmlContent(xmlStr: string, mediaMap?: Map<string, string>): string {
  if (!xmlStr) return '';

  const processed = xmlStr.replace(/<w:tbl(?:\s+[^>]*)?>([\s\S]*?)<\/w:tbl>/g, (_m, tblBody) => {
    const rows: string[] = [];
    const trRegex = /<w:tr(?:\s+[^>]*)?>([\s\S]*?)<\/w:tr>/g;
    let trMatch: RegExpExecArray | null;
    while ((trMatch = trRegex.exec(tblBody)) !== null) {
      const cells: string[] = [];
      const tcRegex = /<w:tc(?:\s+[^>]*)?>([\s\S]*?)<\/w:tc>/g;
      let tcMatch: RegExpExecArray | null;
      while ((tcMatch = tcRegex.exec(trMatch[1])) !== null) {
        let txt = '';
        const tRegex = /<w:t(?:\s+[^>]*)?>([^<]*)<\/w:t>/g;
        let tMatch: RegExpExecArray | null;
        while ((tMatch = tRegex.exec(tcMatch[1])) !== null) txt += tMatch[1];
        cells.push(txt.trim().replace(/\|/g, '\\|') || ' ');
      }
      if (cells.length > 0) rows.push(`| ${cells.join(' | ')} |`);
    }
    if (rows.length === 0) return '';
    const colCount = rows[0].split('|').filter((c) => c.trim().length > 0).length;
    const sep = `| ${new Array(colCount).fill('---').join(' | ')} |`;
    return `\n\n<w:p><w:t>${rows[0]}\n${sep}\n${rows.slice(1).join('\n')}</w:t></w:p>\n\n`;
  });

  const paragraphs: string[] = [];
  const pRegex = /<w:p(?:\s+[^>]*)?>([\s\S]*?)<\/w:p>/g;
  let pMatch: RegExpExecArray | null;
  let imgIndex = 0;

  while ((pMatch = pRegex.exec(processed)) !== null) {
    const pBody = pMatch[1];
    const isHeading1 = /<w:pStyle\s+w:val="Heading1"/i.test(pBody) || /<w:outlineLvl\s+w:val="0"/i.test(pBody);
    const isHeading2 = /<w:pStyle\s+w:val="Heading2"/i.test(pBody) || /<w:outlineLvl\s+w:val="1"/i.test(pBody);
    const isHeading3 = /<w:pStyle\s+w:val="Heading3"/i.test(pBody) || /<w:outlineLvl\s+w:val="2"/i.test(pBody);

    let embedUrl = '';
    if (mediaMap && mediaMap.size > 0) {
      const blipMatch = pBody.match(/(?:r:embed|r:id)="([^"]+)"/i);
      if (blipMatch) embedUrl = mediaMap.get(blipMatch[1]) || '';
    }

    const tRegex = /<w:t(?:\s+[^>]*)?>([^<]*)<\/w:t>/g;
    let tMatch: RegExpExecArray | null;
    let pText = '';
    while ((tMatch = tRegex.exec(pBody)) !== null) pText += tMatch[1];

    const trimmed = pText.trim();
    if (embedUrl) {
      imgIndex++;
      const alt = trimmed ? `${trimmed}_图${imgIndex}` : `Word配图_${imgIndex}`;
      paragraphs.push(`[图片素材: ${alt} | 地址: ${embedUrl}]`);
      if (trimmed) paragraphs.push(trimmed);
      continue;
    }

    if (!trimmed) continue;
    if (isHeading1) paragraphs.push(`# ${trimmed}`);
    else if (isHeading2) paragraphs.push(`## ${trimmed}`);
    else if (isHeading3) paragraphs.push(`### ${trimmed}`);
    else paragraphs.push(trimmed);
  }

  return paragraphs.join('\n\n');
}

/**
 * 全生态通用的 Office 文档远程/本地异步读取与提取入口
 */
export async function loadOfficeDocumentContent(
  url: string,
  filename: string
): Promise<string> {
  const lowerName = filename.toLowerCase();
  const res = await fetch(url);
  if (!res.ok) throw new Error(`无法获取文件内容: HTTP ${res.status}`);

  if (lowerName.endsWith('.csv') || lowerName.endsWith('.tsv') || lowerName.endsWith('.txt')) {
    return await res.text();
  }

  if (lowerName.endsWith('.docx')) {
    const buffer = await res.arrayBuffer();
    const pkg = await extractDocxPackage(buffer);
    if (pkg.xmlStr) {
      const extracted = extractDocxXmlContent(pkg.xmlStr, pkg.mediaMap);
      if (extracted.trim()) return extracted;
    }
    try {
      const fallbackText = new TextDecoder('utf-8').decode(buffer);
      if (/^[\x20-\x7E\r\n\t\u4e00-\u9fa5]+$/.test(fallbackText.slice(0, 200))) {
        return fallbackText;
      }
    } catch {}
    return '（已读取 Word 原件，未检测到纯文本段落）';
  }

  if (lowerName.endsWith('.xlsx')) {
    const buffer = await res.arrayBuffer();
    const stringsXml = await extractFileFromZip(buffer, 'xl/sharedStrings.xml');
    if (stringsXml) {
      const tRegex = /<t(?:\s+[^>]*)?>([^<]*)<\/t>/g;
      let tMatch: RegExpExecArray | null;
      const cells: string[] = [];
      while ((tMatch = tRegex.exec(stringsXml)) !== null) cells.push(tMatch[1]);
      if (cells.length > 0) return cells.join('\t');
    }
  }

  if (lowerName.endsWith('.pptx')) {
    const buffer = await res.arrayBuffer();
    const { extractPptxPackage } = await import('./pptxLoader');
    const deck = await extractPptxPackage(buffer);
    if (deck.slides.length > 0) {
      return deck.slides
        .map((s) => {
          const parts: string[] = [`# 幻灯片 ${s.page}: ${s.title}`];
          if (s.bullets.length > 0) parts.push(s.bullets.map((b) => `- ${b}`).join('\n'));
          if (s.paragraphs.length > 0) parts.push(s.paragraphs.join('\n\n'));
          if (s.imageUrls.length > 0) parts.push(s.imageUrls.map((img) => `[图片素材: 配图 | 地址: ${img}]`).join('\n'));
          return parts.join('\n\n');
        })
        .join('\n\n---\n\n');
    }
  }

  return await res.text();
}
