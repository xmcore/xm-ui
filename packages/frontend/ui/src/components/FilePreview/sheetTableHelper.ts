/**
 * sheetTableHelper.ts — 电子表格坐标换算、单元格编辑与多格式序列化引擎
 *
 * 遵循 docs/guides/page-modular.md 单文件 ≤ 300 行死锁红线。
 */

/**
 * 将列索引 (0, 1, 2...) 换算为 Excel 字母标尺 (A, B... Z, AA, AB...)
 */
export function getColumnLabel(index: number): string {
  let label = '';
  let num = index;
  while (num >= 0) {
    label = String.fromCharCode((num % 26) + 65) + label;
    num = Math.floor(num / 26) - 1;
  }
  return label;
}

/**
 * 将 Excel 坐标 (如 "B3") 解析为零基行列索引 { row: 2, col: 1 }
 */
export function parseCellCoordinate(coord: string): { row: number; col: number } | null {
  const match = coord.trim().match(/^([A-Z]+)(\d+)$/i);
  if (!match) return null;

  const letters = match[1].toUpperCase();
  const rowNum = parseInt(match[2], 10) - 1;

  let colNum = 0;
  for (let i = 0; i < letters.length; i++) {
    colNum = colNum * 26 + (letters.charCodeAt(i) - 64);
  }

  return { row: rowNum, col: colNum - 1 };
}

/**
 * 将二维矩阵数据序列化为高兼容性 Markdown 表格
 */
export function formatSheetToMarkdown(rows: string[][]): string {
  if (rows.length === 0) return '';
  const maxCols = Math.max(...rows.map((r) => r.length), 1);
  const normalized = rows.map((r) => {
    const filled = [...r];
    while (filled.length < maxCols) filled.push('');
    return filled;
  });

  const lines: string[] = [];
  const header = normalized[0].map((c) => c.replace(/\|/g, '\\|').trim() || ' ');
  lines.push(`| ${header.join(' | ')} |`);
  lines.push(`| ${new Array(maxCols).fill('---').join(' | ')} |`);

  for (let i = 1; i < normalized.length; i++) {
    const row = normalized[i].map((c) => c.replace(/\|/g, '\\|').trim() || ' ');
    lines.push(`| ${row.join(' | ')} |`);
  }

  return lines.join('\n');
}

/**
 * 将二维矩阵数据序列化为制表符分隔文本 (TSV，用于一键粘贴至本地 Excel)
 */
export function formatSheetToTsv(rows: string[][]): string {
  return rows.map((r) => r.join('\t')).join('\n');
}

/**
 * 将二维矩阵数据序列化为 CSV 格式
 */
export function formatSheetToCsv(rows: string[][]): string {
  return rows
    .map((r) =>
      r
        .map((c) => {
          if (c.includes(',') || c.includes('"') || c.includes('\n')) {
            return `"${c.replace(/"/g, '""')}"`;
          }
          return c;
        })
        .join(',')
    )
    .join('\n');
}
