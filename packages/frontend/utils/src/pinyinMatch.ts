/**
 * @xmcore/utils — 汉字拼音首字母提取与模糊联想检索工具
 *
 * 遵循零外部重依赖原则，基于中文国标区间与常用姓氏多音字表实现，
 * 支持拼音首字母（如 "zjl" -> "周杰伦"）、全字模糊与多音字匹配。
 */

// 常见多音字姓氏优先首字母
const POLYPHONE_SURNAME_MAP: Record<string, string> = {
  曾: 'z',
  单: 's',
  解: 'x',
  仇: 'q',
  区: 'o',
  查: 'z',
  缪: 'm',
  朴: 'p',
  繁: 'p',
  盖: 'g',
  翟: 'z',
  冼: 'x',
  尉: 'y',
  乐: 'y',
};

// GB2312 拼音字母边界字
const BOUNDARIES = [
  { char: '啊', letter: 'a' },
  { char: '芭', letter: 'b' },
  { char: '擦', letter: 'c' },
  { char: '搭', letter: 'd' },
  { char: '蛾', letter: 'e' },
  { char: '发', letter: 'f' },
  { char: '噶', letter: 'g' },
  { char: '哈', letter: 'h' },
  { char: '击', letter: 'j' },
  { char: '喀', letter: 'k' },
  { char: '垃', letter: 'l' },
  { char: '妈', letter: 'm' },
  { char: '拿', letter: 'n' },
  { char: '哦', letter: 'o' },
  { char: '啪', letter: 'p' },
  { char: '期', letter: 'q' },
  { char: '然', letter: 'r' },
  { char: '撒', letter: 's' },
  { char: '塌', letter: 't' },
  { char: '挖', letter: 'w' },
  { char: '昔', letter: 'x' },
  { char: '压', letter: 'y' },
  { char: '匝', letter: 'z' },
];

/**
 * 获取单个字符的拼音首字母（小写 a-z，非汉字返回原字符）
 */
export function getCharInitial(char: string): string {
  if (!char) return '';
  // 已经是英文字母或数字
  if (/^[a-zA-Z0-9]$/.test(char)) {
    return char.toLowerCase();
  }

  // 姓氏多音字特殊处理
  if (POLYPHONE_SURNAME_MAP[char]) {
    return POLYPHONE_SURNAME_MAP[char];
  }

  // 仅对常用汉字区间处理
  if (char < '\u4e00' || char > '\u9fa5') {
    return char;
  }

  // 利用 GB2312 拼音排序比较
  for (let i = BOUNDARIES.length - 1; i >= 0; i--) {
    if (char.localeCompare(BOUNDARIES[i].char, 'zh-CN-u-co-pinyin') >= 0) {
      return BOUNDARIES[i].letter;
    }
  }

  return char;
}

/**
 * 获取字符串的拼音首字母缩写（例如 "周杰伦" -> "zjl"）
 */
export function getPinyinInitials(str: string): string {
  if (!str) return '';
  return Array.from(str)
    .map(getCharInitial)
    .join('')
    .toLowerCase();
}

/**
 * 拼音首字母/原文本模糊匹配
 * @param sourceText 被搜索的目标文本（如 "周杰伦"）
 * @param query 用户的输入（如 "zjl", "zj", "周", "杰伦", "138"）
 * @returns 是否匹配命中
 */
export function matchPinyin(sourceText: string, query: string): boolean {
  if (!query || !query.trim()) return true;
  if (!sourceText) return false;

  const q = query.trim().toLowerCase();
  const raw = sourceText.toLowerCase();

  // 1. 直接包含汉字或子串
  if (raw.includes(q)) {
    return true;
  }

  // 2. 拼音首字母包含检索词（如 "zjl" 包含 "zj"）
  const initials = getPinyinInitials(sourceText);
  if (initials.includes(q)) {
    return true;
  }

  // 3. 连续子序列宽松匹配（如 "zl" 匹配 "z[j]l"）
  let sIdx = 0;
  let qIdx = 0;
  while (sIdx < initials.length && qIdx < q.length) {
    if (initials[sIdx] === q[qIdx]) {
      qIdx++;
    }
    sIdx++;
  }

  return qIdx === q.length;
}
