/**
 * @xmcore/utils — 原生自研 DOM 转 Canvas 工具 (html2canvas 轻量自研替代)
 * 基于 SVG <foreignObject> 与 Canvas 2D 高清绘制，零外部依赖。
 */

export interface DomToCanvasOptions {
  backgroundColor?: string | null
  scale?: number
  width?: number
  height?: number
}

/**
 * 将指定 DOM 节点渲染为 HTMLCanvasElement
 */
export async function domToCanvas(
  element: HTMLElement,
  options?: DomToCanvasOptions
): Promise<HTMLCanvasElement> {
  if (!element || typeof document === 'undefined') {
    throw new Error('[domToCanvas] Target element is not valid or document is undefined')
  }

  const scale = options?.scale || (window.devicePixelRatio || 1)
  const rect = element.getBoundingClientRect()
  const width = options?.width || Math.ceil(rect.width) || 300
  const height = options?.height || Math.ceil(rect.height) || 150
  const backgroundColor = options?.backgroundColor || null

  // 1. 克隆 DOM 并嵌入内联样式
  const clone = element.cloneNode(true) as HTMLElement;
  clone.style.margin = '0';
  clone.style.position = 'static';
  clone.style.width = `${width}px`;
  clone.style.height = `${height}px`;

  // 1.1 移除无法在 SVG 图像沙箱中渲染的媒体标签（避免浏览器安全拦截）
  try {
    const mediaEls = clone.querySelectorAll('video, audio, iframe, object, embed');
    for (let i = 0; i < mediaEls.length; i++) {
      mediaEls[i].remove();
    }
  } catch (_) {}

  // 1.2 内联并固化已加载图片与 Canvas 缓冲数据，杜绝 SVG 跨域沙箱丢失
  try {
    const origImgs = element.querySelectorAll('img');
    const cloneImgs = clone.querySelectorAll('img');
    for (let i = 0; i < origImgs.length; i++) {
      const orig = origImgs[i];
      const cl = cloneImgs[i];
      let inlined = false;
      if (orig && orig.complete && orig.naturalWidth > 0) {
        try {
          const tc = document.createElement('canvas');
          tc.width = orig.naturalWidth;
          tc.height = orig.naturalHeight;
          const tctx = tc.getContext('2d');
          if (tctx) {
            tctx.drawImage(orig, 0, 0);
            cl.src = tc.toDataURL('image/png');
            inlined = true;
          }
        } catch (_) {}
      }
      // 关键防沙箱拦截：跨域图片若无法转为 DataURL，绝不能在 SVG 中留有 http/https 链接
      if (!inlined && cl && cl.src && !cl.src.startsWith('data:')) {
        cl.removeAttribute('src');
        cl.style.backgroundColor = '#e2e8f0';
      }
    }

    const origCanvases = element.querySelectorAll('canvas');
    const cloneCanvases = clone.querySelectorAll('canvas');
    for (let i = 0; i < origCanvases.length; i++) {
      const orig = origCanvases[i];
      const cl = cloneCanvases[i];
      if (orig && cl && orig.width > 0 && orig.height > 0) {
        try {
          const img = document.createElement('img');
          img.src = orig.toDataURL('image/png');
          img.style.cssText = orig.style.cssText;
          img.className = orig.className;
          cl.parentNode?.replaceChild(img, cl);
        } catch (_) {}
      }
    }

    // 为子 SVG 补充命名空间，保证严格 XML 解析通过
    const svgs = clone.querySelectorAll('svg');
    for (let i = 0; i < svgs.length; i++) {
      if (!svgs[i].getAttribute('xmlns')) {
        svgs[i].setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      }
    }
  } catch (_) {}

  // 1.3 收集全局样式表规则，保证 Tailwind / UnoCSS / CSS 变量完全生效
  let styleRules = '';
  try {
    const styleEls = document.querySelectorAll('style');
    for (let i = 0; i < styleEls.length; i++) {
      const text = styleEls[i].textContent || '';
      styleRules += text.replace(/\]\]>/g, ']]&gt;') + '\n';
    }
  } catch (_) {}

  // 关键防沙箱拦截：剥离所有 @import、@font-face 和外部 http/https url()，杜绝外部子资源安全违规
  styleRules = styleRules.replace(/@import\s+[^;]+;/gi, '');
  styleRules = styleRules.replace(/@font-face\s*\{[^}]*\}/gi, '');
  styleRules = styleRules.replace(/url\(\s*['"]?(?:https?:|\/\/)[^'")]+['"]?\s*\)/gi, 'none');

  // 将克隆体转为 XML 字符串
  const serializer = new XMLSerializer();
  const htmlString = serializer.serializeToString(clone);

  const computedBg = typeof window !== 'undefined' ? window.getComputedStyle(element).backgroundColor : '';
  const effectiveBg = (backgroundColor && backgroundColor !== 'transparent')
    ? backgroundColor
    : (computedBg && computedBg !== 'rgba(0, 0, 0, 0)' && computedBg !== 'transparent' ? computedBg : '#ffffff');

  // 2. 构建 SVG <foreignObject> Blob URL
  const svgString = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
      <style>
        /* <![CDATA[ */
        ${styleRules}
        /* ]]> */
      </style>
      <foreignObject width="100%" height="100%">
        <div xmlns="http://www.w3.org/1999/xhtml" style="width:${width}px;height:${height}px;background:${effectiveBg};overflow:hidden;box-sizing:border-box;">
          ${htmlString}
        </div>
      </foreignObject>
    </svg>
  `.trim();

  const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const blobUrl = URL.createObjectURL(blob);

  // 3. 创建 Canvas 2D
  const canvas = document.createElement('canvas');
  canvas.width = Math.floor(width * scale);
  canvas.height = Math.floor(height * scale);

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    URL.revokeObjectURL(blobUrl);
    throw new Error('[domToCanvas] Failed to get 2d context');
  }

  // 背景绘制（防透明底漏光）
  ctx.fillStyle = effectiveBg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.scale(scale, scale);

  // 4. 将 SVG Image 绘制入 Canvas
  await new Promise<void>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const cleanUp = () => {
      URL.revokeObjectURL(blobUrl);
      resolve();
    };
    img.onload = () => {
      try {
        ctx.drawImage(img, 0, 0, width, height);
      } catch (_) {}
      cleanUp();
    };
    img.onerror = () => {
      ctx.fillStyle = effectiveBg;
      ctx.fillRect(0, 0, width, height);
      cleanUp();
    };
    img.src = blobUrl;
  });

  return canvas;
}

/** 兼容别名导出 (供零成本替换 import html2canvas from 'html2canvas') */
export const html2canvas = domToCanvas

export default domToCanvas
