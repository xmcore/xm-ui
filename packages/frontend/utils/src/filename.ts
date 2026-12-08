/**
 * filename.ts — 跨平台与 Windows 系统安全文件名清洗与规范化命名工具
 * 严格防御 Windows "os error 123" (ERROR_INVALID_NAME: 文件名、目录名或卷标语法不正确)
 * 遵循 page-modular 规范与 300 行死锁红线
 */

/**
 * Windows 保留设备名称正则 (CON, PRN, AUX, NUL, COM1-9, LPT1-9)
 */
const WINDOWS_RESERVED_NAMES = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i;

/**
 * 清洗并规范化操作系统安全的文件名
 *
 * 核心防御策略：
 * 1. 剔除换行符 (\r, \n)、制表符 (\t) 与所有控制字符 (0x00-0x1F, 0x7F)
 * 2. 剔除零宽字符与特殊 Unicode 不可见字符 (\u200B-\u200D, \uFEFF 等)
 * 3. 剥离文案中混杂的 http/https 网络直链
 * 4. 替换 Windows 严格禁用的路径字符: \ / : * ? " < > |
 * 5. 严格移除 Windows 禁忌的首尾空白字符与尾随句点 (.)
 * 6. 防范 Windows 系统保留设备名 (CON, PRN, AUX, NUL 等)
 * 7. 长度安全截断 (默认最大主名 60 字，防止突破 MAX_PATH 260 限制)
 * 8. 空名安全兜底
 *
 * @param rawName 原始文件名 (可包含扩展名)
 * @param fallback 兜底名称 (默认 'media')
 * @param maxLength 主名最大字符长度 (默认 60)
 */
export function sanitizeFileName(
  rawName?: string | null,
  fallback: string = 'media',
  maxLength: number = 60
): string {
  if (!rawName || typeof rawName !== 'string') {
    return fallback;
  }

  // 1. 分离扩展名 (如 .mp3, .mp4, .jpg 等)
  let baseName = rawName.trim();
  let ext = '';
  const extMatch = baseName.match(/\.([a-zA-Z0-9]{1,10})$/);
  if (extMatch) {
    ext = extMatch[1].toLowerCase();
    baseName = baseName.slice(0, -extMatch[0].length);
  }

  // 2. 清洗主文件名
  let clean = baseName
    // 剥离文案中混入的完整 URL
    .replace(/https?:\/\/[^\s]+/gi, '')
    // 剔除换行符、回车符、制表符等空白换行 (防 os error 123 核心)
    .replace(/[\r\n\t\f\v]/g, ' ')
    // 剔除零宽字符与不可见格式字符
    .replace(/[\u200B-\u200D\uFEFF\u202A-\u202E]/g, '')
    // 替换 Windows 绝对非法路径符号
    .replace(/[\\/:*?"<>|]/g, '_');

  // 严格过滤 ASCII 隐藏控制字符 (0-31 及 127)，无正则避免 eslint no-control-regex
  clean = Array.from(clean)
    .filter((ch) => {
      const code = ch.charCodeAt(0);
      return (code >= 32 && code !== 127) || code > 127;
    })
    .join('')
    // 将连续多个空格缩减为单个空格
    .replace(/\s+/g, ' ')
    // 缩减连续下划线
    .replace(/_+/g, '_')
    // 严格剔除首尾的空格、句点、下划线与中划线 (Windows 禁止尾随句点或空格)
    .replace(/^[\s._-]+|[\s._-]+$/g, '');

  // 3. 字符长度截断 (按 Unicode 字符数组安全截断，避免切断双字节 Emoji)
  if (clean.length > maxLength) {
    clean = Array.from(clean).slice(0, maxLength).join('').replace(/[\s._-]+$/g, '');
  }

  // 4. 兜底空主名
  if (!clean) {
    clean = fallback;
  }

  // 5. 规避 Windows 保留设备名称
  if (WINDOWS_RESERVED_NAMES.test(clean)) {
    clean = `xm_${clean}`;
  }

  return ext ? `${clean}.${ext}` : clean;
}

export interface FormatMediaFileNameOptions {
  /** 提取到的标题或文案 */
  title?: string | null;
  /** 作者昵称 (可选) */
  authorName?: string | null;
  /** 图集序号 (从 1 开始) */
  index?: number;
  /** 目标文件扩展名 (如 mp3, mp4, jpg 等) */
  extension: string;
  /** 缺省标题兜底 */
  defaultTitle?: string;
  /** 主名最大字符截取限制 */
  maxLength?: number;
}

/**
 * 针对短视频/原声嗅探提取的音画图文素材，生成统一且规范优雅的文件名
 *
 * 规范命名输出标准：
 * - 存在作者与标题：[作者名] 规范标题.mp3 / [作者名] 规范标题.mp4
 * - 无作者仅标题：规范标题.mp3
 * - 图集原图：[作者名] 规范标题_01.jpg / 规范标题_01.jpg
 * - 全程无非法字符、无换行、无尾随点空格，长度合规
 */
export function formatMediaFileName(options: FormatMediaFileNameOptions): string {
  const {
    title,
    authorName,
    index,
    extension,
    defaultTitle = '音画素材',
    maxLength = 45,
  } = options;

  const rawTitle = (title || '').trim();
  const cleanTitle = sanitizeFileName(rawTitle || defaultTitle, defaultTitle, maxLength);

  // 清洗作者昵称 (最长 16 字符)
  const cleanAuthor = authorName ? sanitizeFileName(authorName.trim(), '', 16) : '';

  // 规范排版结构
  let nameWithoutExt = cleanAuthor ? `[${cleanAuthor}] ${cleanTitle}` : cleanTitle;

  // 图集多图带两位序号后缀
  if (typeof index === 'number' && index > 0) {
    const padIndex = String(index).padStart(2, '0');
    nameWithoutExt = `${nameWithoutExt}_${padIndex}`;
  }

  const cleanExt = (extension || '').replace(/^\./, '').trim().toLowerCase();
  return sanitizeFileName(`${nameWithoutExt}.${cleanExt}`, `${defaultTitle}.${cleanExt}`, maxLength + 30);
}
