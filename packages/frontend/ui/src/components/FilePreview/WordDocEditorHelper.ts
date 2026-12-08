/**
 * WordDocEditorHelper.ts — 在线 Word 排版编辑器的 DOM 命令与 Markdown 转换辅助
 *
 * 遵循 docs/guides/page-modular.md 单文件 ≤ 300 行死锁红线。
 */

export function executeEditorCommand(cmd: string, val?: string) {
  document.execCommand(cmd, false, val);
}

export function insertImageIntoEditor(src: string, alt: string = '配图') {
  const html = `<div style="text-align: center; margin: 16px 0;"><img src="${src}" alt="${alt}" style="max-width: 90%; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); border: 1px solid #e5e7eb;" /><p style="font-size: 11px; color: #6b7280; margin-top: 4px;">${alt}</p></div><p><br></p>`;
  document.execCommand('insertHTML', false, html);
}

export function insertTableIntoEditor(rows: number = 3, cols: number = 3) {
  let ths = '';
  for (let c = 1; c <= cols; c++) {
    ths += `<th style="border: 1px solid #d1d5db; padding: 6px 10px; background: #f3f4f6; font-weight: 600;">表头 ${c}</th>`;
  }
  let trs = '';
  for (let r = 1; r < rows; r++) {
    let tds = '';
    for (let c = 1; c <= cols; c++) {
      tds += `<td style="border: 1px solid #d1d5db; padding: 6px 10px;">单元格 ${r}-${c}</td>`;
    }
    trs += `<tr>${tds}</tr>`;
  }
  const tableHtml = `<table style="width: 100%; border-collapse: collapse; margin: 14px 0; font-size: 12px;"><thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table><p><br></p>`;
  document.execCommand('insertHTML', false, tableHtml);
}

export function insertCalloutIntoEditor() {
  const html = `<div style="padding: 10px 14px; margin: 12px 0; border-radius: 8px; background: #eff6ff; border-left: 4px solid #3b82f6; color: #1e3a8a; font-size: 13px;"><strong>💡 提示注意：</strong>在此处输入关键配置或特别说明...</div><p><br></p>`;
  document.execCommand('insertHTML', false, html);
}

export function insertDividerIntoEditor() {
  const html = `<hr style="margin: 20px 0; border: none; border-top: 1px solid #e5e7eb;" /><p><br></p>`;
  document.execCommand('insertHTML', false, html);
}

/**
 * 将 contentEditable 的 DOM 树转换为知识库兼容的 Markdown / 图文锚点文本
 */
export function domToKnowledgeMarkdown(container: HTMLElement): string {
  const parts: string[] = [];

  for (const node of Array.from(container.childNodes)) {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent?.trim();
      if (text) parts.push(text);
      continue;
    }

    if (node.nodeType === Node.ELEMENT_NODE) {
      const el = node as HTMLElement;
      const tag = el.tagName.toLowerCase();

      if (tag === 'h1') {
        parts.push(`# ${el.innerText.trim()}`);
      } else if (tag === 'h2') {
        parts.push(`## ${el.innerText.trim()}`);
      } else if (tag === 'h3') {
        parts.push(`### ${el.innerText.trim()}`);
      } else if (tag === 'hr') {
        parts.push('---');
      } else if (tag === 'table') {
        const rows: string[] = [];
        for (const tr of Array.from(el.querySelectorAll('tr'))) {
          const cells = Array.from(tr.querySelectorAll('th, td')).map((c) => (c as HTMLElement).innerText.trim() || ' ');
          if (cells.length > 0) rows.push(`| ${cells.join(' | ')} |`);
        }
        if (rows.length > 0) {
          const colCount = rows[0].split('|').filter((c) => c.trim().length > 0).length;
          const sep = `| ${new Array(colCount).fill('---').join(' | ')} |`;
          parts.push(`${rows[0]}\n${sep}\n${rows.slice(1).join('\n')}`);
        }
      } else if (tag === 'ul') {
        for (const li of Array.from(el.querySelectorAll('li'))) {
          parts.push(`- ${(li as HTMLElement).innerText.trim()}`);
        }
      } else if (tag === 'ol') {
        let idx = 1;
        for (const li of Array.from(el.querySelectorAll('li'))) {
          parts.push(`${idx++}. ${(li as HTMLElement).innerText.trim()}`);
        }
      } else {
        // 检查内嵌图片
        const imgs = el.querySelectorAll('img');
        if (imgs.length > 0) {
          for (const img of Array.from(imgs)) {
            const alt = img.getAttribute('alt') || 'Word配图';
            const src = img.getAttribute('src') || '';
            if (src) parts.push(`[图片素材: ${alt} | 地址: ${src}]`);
          }
          const text = el.innerText.trim();
          if (text) parts.push(text);
        } else {
          const text = el.innerText.trim();
          if (text) parts.push(text);
        }
      }
    }
  }

  return parts.join('\n\n');
}
