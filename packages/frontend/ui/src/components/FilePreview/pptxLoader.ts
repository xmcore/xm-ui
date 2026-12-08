/**
 * pptxLoader.ts — PPTX 演示幻灯片零依赖纯前端解压提取与结构化流式解析引擎
 *
 * 遵循 docs/guides/page-modular.md 单文件 ≤ 300 行死锁红线。
 */

export interface SlideItem {
  page: number;
  title: string;
  bullets: string[];
  paragraphs: string[];
  imageUrls: string[];
}

export interface SlideDeckData {
  title: string;
  totalSlides: number;
  slides: SlideItem[];
}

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
 * 从 PPTX 二进制流中解压并提取全部幻灯片内容与多媒体配图
 */
export async function extractPptxPackage(buffer: ArrayBuffer): Promise<SlideDeckData> {
  const bytes = new Uint8Array(buffer);
  const dataView = new DataView(buffer);
  let offset = 0;

  const rawSlides = new Map<number, string>();
  const rawRels = new Map<number, string>();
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

    // 匹配 ppt/slides/slideX.xml
    const slideMatch = lower.match(/^ppt\/slides\/slide(\d+)\.xml$/);
    if (slideMatch) {
      const decomp = await decompressZipEntry(entryData, compressionMethod);
      if (decomp) {
        rawSlides.set(parseInt(slideMatch[1], 10), new TextDecoder('utf-8').decode(decomp));
      }
    } else if (lower.startsWith('ppt/slides/_rels/slide') && lower.endsWith('.xml.rels')) {
      const relMatch = lower.match(/^ppt\/slides\/_rels\/slide(\d+)\.xml\.rels$/);
      if (relMatch) {
        const decomp = await decompressZipEntry(entryData, compressionMethod);
        if (decomp) {
          rawRels.set(parseInt(relMatch[1], 10), new TextDecoder('utf-8').decode(decomp));
        }
      }
    } else if (lower.startsWith('ppt/media/')) {
      const decomp = await decompressZipEntry(entryData, compressionMethod);
      if (decomp) {
        let mime = 'image/png';
        if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) mime = 'image/jpeg';
        else if (lower.endsWith('.webp')) mime = 'image/webp';
        else if (lower.endsWith('.svg')) mime = 'image/svg+xml';
        rawMedia.set(lower, { data: decomp, mime });
      }
    }

    offset = dataStart + compressedSize;
  }

  // 按幻灯片序号排序
  const sortedPageNumbers = Array.from(rawSlides.keys()).sort((a, b) => a - b);
  const slides: SlideItem[] = [];

  for (const pageNum of sortedPageNumbers) {
    const xml = rawSlides.get(pageNum) || '';
    const relsXml = rawRels.get(pageNum) || '';

    // 解析当前页的图片关系
    const mediaMap = new Map<string, string>();
    if (relsXml) {
      const relRegex = /<Relationship\s+[^>]*Id="([^"]+)"[^>]*Target="([^"]+)"/g;
      let match: RegExpExecArray | null;
      while ((match = relRegex.exec(relsXml)) !== null) {
        const id = match[1];
        let target = match[2].replace(/\\/g, '/');
        if (!target.startsWith('ppt/')) target = 'ppt/' + target.replace(/^(\.\.\/)+/, '');
        const media = rawMedia.get(target.toLowerCase());
        if (media && typeof URL !== 'undefined' && URL.createObjectURL) {
          mediaMap.set(id, URL.createObjectURL(new Blob([media.data], { type: media.mime })));
        }
      }
    }

    // 解析当前页的图片引用
    const imageUrls: string[] = [];
    const blipRegex = /<(?:a|p):blip\s+[^>]*r:embed="([^"]+)"/g;
    let blipMatch: RegExpExecArray | null;
    while ((blipMatch = blipRegex.exec(xml)) !== null) {
      const imgUrl = mediaMap.get(blipMatch[1]);
      if (imgUrl && !imageUrls.includes(imgUrl)) imageUrls.push(imgUrl);
    }

    // 解析形状与文本
    const shapes = xml.match(/<p:sp(?:\s+[^>]*)?>([\s\S]*?)<\/p:sp>/g) || [];
    let title = '';
    const bullets: string[] = [];
    const paragraphs: string[] = [];

    for (const shape of shapes) {
      const isTitleShape = /type="(?:title|ctrTitle)"/i.test(shape);
      const pMatches = shape.match(/<a:p(?:\s+[^>]*)?>([\s\S]*?)<\/a:p>/g) || [shape];
      for (const pXml of pMatches) {
        const textMatches = pXml.match(/<a:t(?:\s+[^>]*)?>([^<]*)<\/a:t>/g) || [];
        const pText = textMatches.map((t) => t.replace(/<\/?[^>]+(>|$)/g, '').trim()).filter(Boolean).join(' ');

        if (!pText) continue;
        if (isTitleShape && !title) {
          title = pText;
        } else if (pText.length < 60 && !title && !pText.startsWith('•') && !pText.startsWith('-')) {
          title = pText;
        } else if (pText.startsWith('•') || pText.startsWith('-') || pText.startsWith('1.') || pText.startsWith('2.')) {
          bullets.push(pText);
        } else {
          paragraphs.push(pText);
        }
      }
    }

    slides.push({
      page: pageNum,
      title: title || `幻灯片 ${pageNum}`,
      bullets,
      paragraphs,
      imageUrls,
    });
  }

  const deckTitle = slides[0]?.title || '演示幻灯片';
  return {
    title: deckTitle,
    totalSlides: slides.length,
    slides,
  };
}

/**
 * 将解析得到的文本/Markdown 智能格式化为幻灯片数组
 */
export function parseMarkdownToSlides(content: string): SlideDeckData {
  if (!content) {
    return { title: '幻灯片演示', totalSlides: 0, slides: [] };
  }

  // 按照 '---' 或 '# 幻灯片' 切割
  const rawSections = content
    .split(/\n(?:---|===|\*\*\*|#\s*幻灯片\s*\d+)\n/)
    .map((s) => s.trim())
    .filter(Boolean);

  const sections = rawSections.length > 0 ? rawSections : [content];
  const slides: SlideItem[] = [];

  sections.forEach((sec, idx) => {
    const lines = sec.split('\n').map((l) => l.trim()).filter(Boolean);
    let title = '';
    const bullets: string[] = [];
    const paragraphs: string[] = [];
    const imageUrls: string[] = [];

    for (const line of lines) {
      const imgMatch = line.match(/\[图片素材:[^|]*\|\s*地址:\s*([^\]]+)\]/) || line.match(/!\[.*?\]\((.*?)\)/);
      if (imgMatch) {
        imageUrls.push(imgMatch[1].trim());
        continue;
      }
      if (line.startsWith('#') && !title) {
        title = line.replace(/^#+\s*/, '').trim();
      } else if (line.startsWith('- ') || line.startsWith('* ') || /^\d+\.\s/.test(line)) {
        bullets.push(line.replace(/^[-*]\s+|\d+\.\s+/, '').trim());
      } else {
        paragraphs.push(line);
      }
    }

    slides.push({
      page: idx + 1,
      title: title || `幻灯片 ${idx + 1}`,
      bullets,
      paragraphs,
      imageUrls,
    });
  });

  return {
    title: slides[0]?.title || '演示幻灯片',
    totalSlides: slides.length,
    slides,
  };
}
