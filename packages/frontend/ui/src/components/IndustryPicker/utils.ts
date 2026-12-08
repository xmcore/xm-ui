import { INDUSTRY_ICON_MAP } from './iconNameMap';
// 记忆化缓存：避免 110 个行业在每次渲染中反复跑 40+ 正则匹配
const iconCache = new Map<string, string>();

export const resolveIcon = (iconStr: string | undefined, indName: string): string => {
  const cacheKey = `${iconStr || ''}__${indName || ''}`;
  const cached = iconCache.get(cacheKey);
  if (cached) return cached;

  let result = 'i-carbon-tag';
  // 0. 修正非标准或不存在的 Carbon 图标类名
  if (iconStr) {
    if (iconStr.includes('i-carbon-shield-security')) {
      iconStr = iconStr.replace('i-carbon-shield-security', 'i-carbon-security');
    } else if (iconStr.includes('i-carbon-building-coalition')) {
      if (indName.includes('钢材') || indName.includes('建材') || indName.includes('批发')) {
        iconStr = iconStr.replace('i-carbon-building-coalition', 'i-carbon-industry');
      } else {
        iconStr = iconStr.replace('i-carbon-building-coalition', 'i-carbon-home');
      }
    } else if (iconStr.includes('i-carbon-hair-cut')) {
      iconStr = iconStr.replace('i-carbon-hair-cut', 'i-carbon-cut');
    }
  }

  // 1. 已经是 UnoCSS 图标类名，直接使用（只提取 i-* 部分，剥离颜色类名防止和外层冲突）
  if (iconStr && iconStr.startsWith('i-')) {
    result = iconStr.split(' ')[0];
    iconCache.set(cacheKey, result);
    return result;
  }

  // 2. 按行业名称关键词智能推断（兜底：icon 字段为空或后端旧数据尚未迁移时）

  for (const [re, icon] of INDUSTRY_ICON_MAP) {
    if (re.test(indName)) {
      result = icon;
      iconCache.set(cacheKey, result);
      return result;
    }
  }

  // 3. 兜底
  result = 'i-carbon-tag';
  iconCache.set(cacheKey, result);
  return result;
};

export function resolveVariant(propVariant?: string): string {
  if (propVariant) return propVariant;
  if (typeof document !== 'undefined' && (
    document.documentElement.classList.contains('dark') || 
    document.body.classList.contains('dark-theme')
  )) {
    return 'dark';
  }
  return 'light';
}

export function getThemeClasses(variant: string, open: boolean, inline?: boolean) {
  return {
    trigger: open ? 'border-[var(--product-brand)] bg-[var(--brand-5)] text-[var(--product-brand)] ring-1 ring-[var(--brand-20)]' : 'border-[var(--border-subtle)] bg-white text-[var(--text-primary)] hover:border-[var(--brand-20)]',
    icon: open ? 'text-[var(--product-brand)]' : 'text-[var(--text-muted)]',
    popup: inline ? 'bg-transparent' : 'bg-white border border-[var(--border-subtle)] shadow-xl rounded-2xl',
    header: 'border-[var(--border-subtle)] bg-transparent',
    input: 'text-[var(--text-primary)]',
    groupHeader: 'bg-[#F8FAFC] text-[var(--text-muted)] border-[var(--border-subtle)]',
    item: {
      normal: 'border-[var(--border-subtle)] bg-[#F8FAFC] text-[var(--text-secondary)] hover:border-[var(--brand-20)] hover:bg-[var(--brand-5)]',
      active: 'border-[var(--product-brand)] bg-[var(--brand-soft)] text-[var(--product-brand)] font-bold',
      locked: 'border-[var(--border-subtle)] bg-gray-100 opacity-50 text-[var(--text-muted)]'
    },
    indexBar: 'border-[var(--border-subtle)] text-[var(--text-muted)]',
    footer: 'border-[var(--border-subtle)] bg-[#F8FAFC] text-[var(--text-muted)]'
  };
}

// 记忆化拼音缓存：避免 110 个行业每次点击或过滤时重复执行大开销拼音解析
const initialCache = new Map<string, string>();
const pinyinSearchCache = new Map<string, { initials: string; full: string }>();

// 常见特殊行业汉字首字母校准表
const SPECIAL_INITIALS: Record<string, string> = {
  重: 'C', 长: 'C', 行: 'H', 厦: 'X', 地: 'D', 乐: 'Y', 调: 'T', 会: 'H',
};

// 汉字首字母拼音快速边界探测（覆盖常用中文，0ms 同步秒开）
function getFastChineseInitial(char: string): string {
  if (!char) return '#';
  if (/^[a-zA-Z]/.test(char)) return char[0].toUpperCase();
  if (SPECIAL_INITIALS[char]) return SPECIAL_INITIALS[char];

  const boundaries: [string, string][] = [
    ['啊', 'A'], ['芭', 'B'], ['擦', 'C'], ['搭', 'D'], ['蛾', 'E'],
    ['发', 'F'], ['噶', 'G'], ['哈', 'H'], ['击', 'J'], ['喀', 'K'],
    ['垃', 'L'], ['妈', 'M'], ['拿', 'N'], ['哦', 'O'], ['啪', 'P'],
    ['期', 'Q'], ['然', 'R'], ['撒', 'S'], ['塌', 'T'], ['挖', 'W'],
    ['昔', 'X'], ['压', 'Y'], ['匝', 'Z']
  ];
  try {
    for (let i = boundaries.length - 1; i >= 0; i--) {
      if (char.localeCompare(boundaries[i][0], 'zh-Hans-CN') >= 0) {
        return boundaries[i][1];
      }
    }
  } catch {
    // 降级保护
  }
  return '#';
}

function getInitialLetter(name: string, pinyinFn: any): string {
  if (!name) return '#';
  const cached = initialCache.get(name);
  if (cached) return cached;

  let initial = '#';
  if (pinyinFn) {
    try {
      const res = pinyinFn(name, { pattern: 'first', toneType: 'none', type: 'array' });
      initial = res?.[0]?.[0]?.toUpperCase() || '#';
    } catch {
      initial = '#';
    }
  }
  if (!/^[A-Z]$/.test(initial)) {
    initial = getFastChineseInitial(name[0]);
  }
  if (!/^[A-Z]$/.test(initial)) initial = '#';
  initialCache.set(name, initial);
  return initial;
}

function getPinyinTokens(name: string, pinyinFn: any): { initials: string; full: string } | null {
  if (!pinyinFn || !name) return null;
  const cached = pinyinSearchCache.get(name);
  if (cached) return cached;

  try {
    const initials = pinyinFn(name, { pattern: 'first', toneType: 'none', type: 'array' }).join('').toLowerCase();
    const full = pinyinFn(name, { toneType: 'none', type: 'array' }).join('').toLowerCase();
    const result = { initials, full };
    pinyinSearchCache.set(name, result);
    return result;
  } catch {
    return null;
  }
}

/** 用户常搜词与行业模板用字不一致时的同义词扩展（如 服装 ↔ 服饰） */
const INDUSTRY_SEARCH_ALIAS_GROUPS: string[][] = [
  ['服装', '服饰', '衣服', '穿衣', '女装', '男装', '童装', '穿搭', '针织', '布料', '快团团', '团购', '团长'],
  ['餐饮', '美食', '食品', '饭店', '小吃', '奶茶'],
  ['医美', '美容', '整形', '皮肤'],
  ['装修', '家装', '建材', '全屋'],
  ['教育', '培训', '考证', '招生'],
  ['汽车', '车险', '4s', '修车'],
];

export function expandIndustrySearchNeedles(keyword: string): string[] {
  const k = keyword.toLowerCase().trim();
  if (!k) return [];
  const set = new Set<string>([k]);
  for (const group of INDUSTRY_SEARCH_ALIAS_GROUPS) {
    const lowered = group.map((g) => g.toLowerCase());
    if (lowered.some((t) => k.includes(t) || t.includes(k))) {
      lowered.forEach((t) => set.add(t));
    }
  }
  return Array.from(set);
}

function industrySearchBlob(ind: Record<string, unknown>): string {
  return [
    ind.name,
    ind.product,
    ind.selling_point,
    ind.persona,
    ind.desc,
    ind._linked_name,
    ind._keywords,
  ]
    .filter((x): x is string => typeof x === 'string' && x.length > 0)
    .join(' ')
    .toLowerCase();
}

function industryMatchesSearchNeedle(ind: Record<string, unknown>, needle: string, pinyinFn: unknown): boolean {
  if (industrySearchBlob(ind).includes(needle)) return true;
  const name = typeof ind.name === 'string' ? ind.name : '';
  if (!pinyinFn || !name) return false;
  const tokens = getPinyinTokens(name, pinyinFn);
  if (tokens) {
    if (tokens.initials.includes(needle) || tokens.full.includes(needle)) return true;
  }
  return false;
}

// 默认无筛选状态的分组缓存（直接复用避免下拉时重复计算 110 个行业分组）
let cachedDefaultIndustriesRef: any[] | null = null;
let cachedDefaultResult: Array<{ letter: string; items: any[] }> | null = null;
let cachedPinyinFnRef: any = null;

export function groupIndustries(params: {
  industries: any[];
  keyword: string;
  filterTab: 'all' | 'activated' | 'locked';
  quota: any;
  value: any;
  mode: any;
  pinyinFn: any;
}) {
  const { industries, keyword, filterTab, quota, value, mode, pinyinFn } = params;

  // 命中默认无筛选缓存
  const isDefaultQuery = !keyword && filterTab === 'all' && mode !== 'multiple';
  if (isDefaultQuery && industries === cachedDefaultIndustriesRef && pinyinFn === cachedPinyinFnRef && cachedDefaultResult) {
    return cachedDefaultResult;
  }
  const needles = keyword ? expandIndustrySearchNeedles(keyword) : [];
  let filtered = industries.filter((ind) => {
    if (!keyword) return true;
    return needles.some((needle) => industryMatchesSearchNeedle(ind, needle, pinyinFn));
  });

  if (filterTab !== 'all' && quota && quota.max >= 0) {
    const aids = quota.activatedIds;
    filtered = filtered.filter(ind =>
      filterTab === 'activated' ? aids.includes(ind.id) : !aids.includes(ind.id)
    );
  }

  const groups: Record<string, any[]> = {};
  const selectedGroup: any[] = [];
  const customGroup: any[] = [];
  const isSearching = !!keyword;

  filtered.forEach(ind => {
    if (mode === 'multiple' && Array.isArray(value) && value.includes(ind.name)) {
      selectedGroup.push(ind);
      if (!isSearching) return;
    }

    if (ind._is_custom) {
      customGroup.push(ind);
      return;
    }

    const initial = getInitialLetter(ind.name, pinyinFn);
    if (!groups[initial]) groups[initial] = [];
    groups[initial].push(ind);
  });

  const sortedKeys = Object.keys(groups).sort((a, b) => {
    if (a === '#') return 1;
    if (b === '#') return -1;
    return a.localeCompare(b);
  });

  const result = sortedKeys.map(key => ({ letter: key, items: groups[key] }));
  if (customGroup.length > 0) {
    result.unshift({ letter: '微信', items: customGroup });
  }
  if (selectedGroup.length > 0 && mode === 'multiple' && !keyword) {
    result.unshift({ letter: '★', items: selectedGroup });
  }
  if (isDefaultQuery) {
    cachedDefaultIndustriesRef = industries;
    cachedPinyinFnRef = pinyinFn;
    cachedDefaultResult = result;
  }
  return result;
}
