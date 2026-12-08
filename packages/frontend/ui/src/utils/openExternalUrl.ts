//! 跨平台外部链接打开与剪贴板工具函数
//! 遵循 docs/guides/page-modular.md 单文件 ≤ 300 行规范

/**
 * 跨端安全打开外部链接（自动适配 Tauri 桌面端与 Web 浏览器）
 * 在 Tauri 环境下调用原生 open_external_url 唤起系统默认浏览器与微信关联协议；
 * 在标准 Web 环境下安全降级为 DOM 模拟点击与 window.open
 */
export async function openExternalUrl(url: string): Promise<boolean> {
  const cleanUrl = url?.trim();
  if (!cleanUrl) return false;

  // 1. 优先尝试调用 Tauri 原生窗口指令 (穿透 Webview 隔离沙箱)
  try {
    const isTauri =
      typeof window !== 'undefined' &&
      (Boolean((window as any).__TAURI_INTERNALS__) ||
        Boolean((window as any).__TAURI__) ||
        Boolean((window as any).__TAURI_METADATA__));

    if (isTauri) {
      const { invoke } = await import('@tauri-apps/api/core');
      await invoke('open_external_url', { url: cleanUrl });
      return true;
    }
  } catch (err) {
    console.warn('[openExternalUrl] Tauri 原生打开失败，降级为 Web 模式:', err);
  }

  // 2. 尝试无感 DOM 模拟点击触发系统打开
  try {
    const a = document.createElement('a');
    a.href = cleanUrl;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    return true;
  } catch (err) {
    // 3. 最终降级 window.open
    try {
      window.open(cleanUrl, '_blank', 'noopener,noreferrer');
      return true;
    } catch {
      return false;
    }
  }
}

/**
 * 跨平台安全复制文本至剪贴板（委托 @xmcore/utils，桌面端走 Tauri）
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  const cleanText = text?.trim();
  if (!cleanText) return false;
  const { writeSystemClipboardText } = await import('@xmcore/utils');
  return writeSystemClipboardText(cleanText);
}
