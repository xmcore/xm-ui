/**
 * officeParser.ts — 前端轻量级 Office 结构化解析引擎
 *
 * 将解析出的文本/切片数据自适应解析为 Word 段落树、大纲目录与 Excel 工作表矩阵。
 * 遵循 docs/guides/page-modular.md 单文件 ≤ 300 行死锁红线。
 */

export interface DocHeading {
  id: string;
  text: string;
  level: number;
}

export interface DocTableData {
  headers: string[];
  rows: string[][];
}

export interface ParsedDocBlock {
  type: 'heading' | 'paragraph' | 'table' | 'list' | 'image' | 'callout' | 'divider';
  text?: string;
  level?: number;
  id?: string;
  table?: DocTableData;
  items?: string[];
  src?: string;
  alt?: string;
  calloutType?: 'info' | 'warning' | 'tip';
}

export interface ParsedWordDocument {
  title: string;
  wordCount: number;
  headings: DocHeading[];
  blocks: ParsedDocBlock[];
}

export interface SheetData {
  name: string;
  rows: string[][];
  maxCols: number;
}

/**
 * 将提取文本智能解析为类 Word 结构树（段落、层级标题、表格、列表、图文并排素材、提示卡片）
 */
export function parseWordDocument(rawText: string, filename: string): ParsedWordDocument {
  const clean = (rawText || '').trim();
  const lines = clean.split(/\r?\n/);
  const headings: DocHeading[] = [];
  const blocks: ParsedDocBlock[] = [];
  let headingCounter = 0;

  let currentTableLines: string[] = [];

  const flushTable = () => {
    if (currentTableLines.length === 0) return;
    const tableData = parseMarkdownOrTsvTable(currentTableLines);
    if (tableData) {
      blocks.push({ type: 'table', table: tableData });
    }
    currentTableLines = [];
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    // 1. 空行
    if (!line) {
      flushTable();
      continue;
    }

    // 2. 表格行检测 (| col1 | col2 | 或 tab 分隔)
    if ((line.startsWith('|') && line.endsWith('|')) || line.includes('\t')) {
      currentTableLines.push(line);
      continue;
    } else {
      flushTable();
    }

    // 3. 图片素材检测: [图片素材: {label} | 地址: {url}]
    const imgMarkerMatch = line.match(/^\[图片素材:\s*(.*?)\s*\|\s*地址:\s*(.*?)\]$/);
    if (imgMarkerMatch) {
      const alt = imgMarkerMatch[1].trim() || 'Word配图';
      const src = imgMarkerMatch[2].trim();
      blocks.push({ type: 'image', alt, src, text: alt });
      continue;
    }

    // 4. Markdown 图片检测: ![alt](url)
    const mdImgMatch = line.match(/^!\[(.*?)\]\((.*?)\)$/);
    if (mdImgMatch) {
      const alt = mdImgMatch[1].trim() || 'Word配图';
      const src = mdImgMatch[2].trim();
      blocks.push({ type: 'image', alt, src, text: alt });
      continue;
    }

    // 5. HTML 图片检测: <img ... src="..." ... />
    const htmlImgMatch = line.match(/<img\s+[^>]*src=["']([^"']+)["'][^>]*>/i);
    if (htmlImgMatch) {
      const src = htmlImgMatch[1].trim();
      const altMatch = line.match(/alt=["']([^"']+)["']/i);
      const alt = altMatch ? altMatch[1].trim() : 'Word配图';
      blocks.push({ type: 'image', alt, src, text: alt });
      continue;
    }

    // 6. 分割线
    if (/^[-*_]{3,}$/.test(line)) {
      blocks.push({ type: 'divider' });
      continue;
    }

    // 7. 引用 / 提示卡片
    if (line.startsWith('> ') || line.startsWith('>')) {
      const text = line.replace(/^>\s*/, '').trim();
      blocks.push({ type: 'callout', text, calloutType: 'info' });
      continue;
    }

    // 8. 标题检测 (# 一级标题 或 一、 二、 1. 2.)
    const mdHeadingMatch = line.match(/^(#{1,6})\s+(.*)$/);
    const numHeadingMatch = line.match(/^([第0-9一二三四五六七八九十]+[、.\s])(.*)$/);

    if (mdHeadingMatch) {
      const level = mdHeadingMatch[1].length;
      const text = mdHeadingMatch[2].trim();
      const id = `heading-${++headingCounter}`;
      headings.push({ id, text, level });
      blocks.push({ type: 'heading', text, level, id });
      continue;
    }

    if (numHeadingMatch && line.length < 50 && !line.endsWith('。')) {
      const text = line;
      const id = `heading-${++headingCounter}`;
      headings.push({ id, text, level: 2 });
      blocks.push({ type: 'heading', text, level: 2, id });
      continue;
    }

    // 9. 列表项检测 (- item 或 * item)
    if (line.startsWith('- ') || line.startsWith('* ') || line.startsWith('• ')) {
      blocks.push({ type: 'list', text: line.replace(/^[-*•]\s+/, '') });
      continue;
    }

    // 10. 普通正文段落
    blocks.push({ type: 'paragraph', text: line });
  }

  flushTable();

  const title = headings[0]?.text || filename.replace(/\.[^/.]+$/, '');
  const wordCount = clean.replace(/\s+/g, '').length;

  return { title, wordCount, headings, blocks };
}

/**
 * 将结构化文档块反序列化为 Markdown / 知识库规范文本
 */
export function docBlocksToMarkdown(blocks: ParsedDocBlock[]): string {
  const parts: string[] = [];
  for (const b of blocks) {
    if (b.type === 'heading') {
      const hashes = '#'.repeat(b.level || 1);
      parts.push(`${hashes} ${b.text || ''}`);
    } else if (b.type === 'image') {
      if (b.src) {
        parts.push(`[图片素材: ${b.alt || 'Word配图'} | 地址: ${b.src}]`);
      }
    } else if (b.type === 'callout') {
      parts.push(`> ${b.text || ''}`);
    } else if (b.type === 'divider') {
      parts.push('---');
    } else if (b.type === 'list') {
      parts.push(`- ${b.text || ''}`);
    } else if (b.type === 'table' && b.table) {
      const { headers, rows } = b.table;
      parts.push(`| ${headers.join(' | ')} |`);
      parts.push(`| ${headers.map(() => '---').join(' | ')} |`);
      for (const row of rows) {
        parts.push(`| ${row.join(' | ')} |`);
      }
    } else if (b.text) {
      parts.push(b.text);
    }
  }
  return parts.join('\n\n');
}

/**
 * 解析表格文本数据（Markdown 或 TSV/CSV 格式）
 */
function parseMarkdownOrTsvTable(lines: string[]): DocTableData | null {
  if (lines.length === 0) return null;

  const rows: string[][] = [];
  for (const line of lines) {
    if (line.match(/^\|?\s*[-:]+[-| :]*\s*\|?$/)) {
      continue; // 过滤 markdown 分隔线 |--|--|
    }
    let cols: string[] = [];
    if (line.includes('\t')) {
      cols = line.split('\t').map((c) => c.trim());
    } else if (line.includes('|')) {
      cols = line
        .split('|')
        .map((c) => c.trim())
        .filter((c, idx, arr) => (idx > 0 && idx < arr.length - 1) || c.length > 0);
    }
    if (cols.length > 0) {
      rows.push(cols);
    }
  }

  if (rows.length === 0) return null;
  const headers = rows[0];
  const dataRows = rows.slice(1);
  return { headers, rows: dataRows.length > 0 ? dataRows : [headers] };
}

/**
 * 将表格或文本解析为 Excel 风格的 Sheet 矩阵
 */
export function parseSpreadsheets(rawText: string, filename: string): SheetData[] {
  const clean = (rawText || '').trim();
  if (!clean) {
    return [{ name: 'Sheet1', rows: [['暂无数据']], maxCols: 1 }];
  }

  // 检测是否存在多个 Sheet 分隔标识（如 [Sheet1] 或 === Sheet ===）
  const sheetSections = clean.split(/(?:^|\n)(?:===+|###+)\s*\[?(Sheet\d+|[^\]\n]+)\]?\s*(?:===+|###+)?\n/i);
  const sheets: SheetData[] = [];

  if (sheetSections.length > 1) {
    for (let i = 1; i < sheetSections.length; i += 2) {
      const name = sheetSections[i].trim() || `Sheet${Math.floor(i / 2) + 1}`;
      const content = sheetSections[i + 1] || '';
      sheets.push(buildSheetFromContent(name, content));
    }
  } else {
    const baseName = filename.replace(/\.[^/.]+$/, '');
    sheets.push(buildSheetFromContent(baseName || 'Sheet1', clean));
  }

  return sheets.length > 0 ? sheets : [{ name: 'Sheet1', rows: [['暂无数据']], maxCols: 1 }];
}

function buildSheetFromContent(name: string, content: string): SheetData {
  const lines = content.split(/\r?\n/).filter((l) => l.trim().length > 0);
  const rows: string[][] = [];
  let maxCols = 1;

  for (const line of lines) {
    if (line.match(/^\|?\s*[-:]+[-| :]*\s*\|?$/)) continue;
    let cells: string[] = [];
    if (line.includes('\t')) {
      cells = line.split('\t').map((c) => c.trim());
    } else if (line.includes(',')) {
      cells = parseCsvLine(line);
    } else if (line.includes('|')) {
      cells = line.split('|').map((c) => c.trim()).filter((c) => c.length > 0);
    } else {
      cells = [line];
    }
    if (cells.length > maxCols) maxCols = cells.length;
    rows.push(cells);
  }

  // 补齐列数对齐网格
  for (const r of rows) {
    while (r.length < maxCols) r.push('');
  }
  return { name, rows: rows.length > 0 ? rows : [['']], maxCols };
}

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(cur.trim());
      cur = '';
    } else {
      cur += char;
    }
  }
  result.push(cur.trim());
  return result;
}
