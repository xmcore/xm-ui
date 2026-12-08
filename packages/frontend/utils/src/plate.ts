import { CN_PLATE_PROVINCES, CN_PROVINCE_SHORTS, type PlateRegion } from './plateRules';
export * from './plateRules';

export interface ParsedPlateNumber {
  region: PlateRegion;
  provinceShort: string;
  provinceCode: string;
  cityLetter: string;
  /** 除省市前缀以外的号牌主体（CN 5~6 位，HK 最多 6 位，MO 最多 4 位） */
  plateNumber: string;
  isNewEnergy: boolean;
  formatted: string;
}

/** 车牌软键盘标准矩阵（不含禁用字母 I 与 O，底部含特殊字） */
export const CN_PLATE_KEYBOARD_ROWS: string[][] = [
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'P', 'K', 'L'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'Z', 'X', 'C'],
  ['V', 'B', 'N', 'M', '港', '澳', '学', '警', '挂'],
];

const CN_SPECIAL_SUFFIX_CHARS = new Set(['港', '澳', '学', '警', '挂']);
const CN_PROVINCE_SET = new Set(CN_PROVINCE_SHORTS);
const CN_PROVINCE_TO_CODE = new Map(CN_PLATE_PROVINCES.map((p) => [p.short, p.code]));

/** 规整原始车牌文本（去除中间点、空格、横杠并转大写） */
export function cleanPlateRaw(raw: string): string {
  return String(raw || '').replace(/[·•\-\s]/g, '').trim().toUpperCase();
}

/** 根据省份简称反查行政区划代码 */
export function resolveProvinceCode(short: string): string {
  return CN_PROVINCE_TO_CODE.get(short) || '44';
}

/** 格式化完整车牌字符串 */
export function formatPlateNumber(
  region: PlateRegion,
  provinceShort: string,
  cityLetter: string,
  plateNumber: string,
): string {
  const num = cleanPlateRaw(plateNumber);
  if (region === 'CN') {
    if (!provinceShort || !cityLetter) return '';
    return num ? `${provinceShort}${cityLetter.toUpperCase()}·${num}` : `${provinceShort}${cityLetter.toUpperCase()}`;
  }
  if (region === 'HK') {
    return num.length > 2 ? `${num.slice(0, 2)} ${num.slice(2)}` : num;
  }
  const letter = (cityLetter || 'P').toUpperCase();
  return num ? `M${letter}·${num}` : `M${letter}`;
}

/** 解析车牌输入字符串为结构化字段 */
export function parsePlateNumber(raw: string, preferredRegion?: PlateRegion): ParsedPlateNumber {
  const clean = cleanPlateRaw(raw);
  const firstChar = clean.slice(0, 1);

  if (preferredRegion === 'MO' || (!preferredRegion && /^M[A-Z]\d{0,4}$/.test(clean))) {
    const second = clean.slice(1, 2);
    const cityLetter = /^[A-Z]$/.test(second) ? second : 'P';
    const plateNumber = (/^[A-Z]$/.test(second) ? clean.slice(2) : clean.slice(1)).slice(0, 4);
    return {
      region: 'MO',
      provinceShort: 'M',
      provinceCode: '82',
      cityLetter,
      plateNumber,
      isNewEnergy: false,
      formatted: formatPlateNumber('MO', 'M', cityLetter, plateNumber),
    };
  }

  if (preferredRegion === 'HK' || (!preferredRegion && /^[A-Z]{1,2}\d{0,4}$/.test(clean))) {
    const plateNumber = CN_PROVINCE_SET.has(firstChar) ? '' : clean.slice(0, 6);
    return {
      region: 'HK',
      provinceShort: '',
      provinceCode: '81',
      cityLetter: '',
      plateNumber,
      isNewEnergy: false,
      formatted: formatPlateNumber('HK', '', '', plateNumber),
    };
  }

  if (CN_PROVINCE_SET.has(firstChar)) {
    const second = clean.slice(1, 2);
    const cityLetter = /^[A-Z]$/.test(second) && second !== 'I' && second !== 'O' ? second : '';
    const plateNumber = (cityLetter ? clean.slice(2) : clean.slice(1)).slice(0, 6);
    const isNewEnergy = plateNumber.length >= 6;
    return {
      region: 'CN',
      provinceShort: firstChar,
      provinceCode: resolveProvinceCode(firstChar),
      cityLetter,
      plateNumber,
      isNewEnergy,
      formatted: formatPlateNumber('CN', firstChar, cityLetter, plateNumber),
    };
  }

  return {
    region: preferredRegion || 'CN',
    provinceShort: '粤',
    provinceCode: '44',
    cityLetter: 'B',
    plateNumber: '',
    isNewEnergy: false,
    formatted: '',
  };
}

/** 校验某按键在当前属地、槽位是否允许输入 */
export function isPlateSlotKeyAllowed(
  key: string,
  region: PlateRegion,
  slotIndex: number,
  isNewEnergy = false,
): boolean {
  if (key === 'BACKSPACE' || key === 'CLEAR' || key === 'ENTER') return true;
  const upper = key.toUpperCase();
  if (upper === 'I' || upper === 'O') return false;

  const isLetter = /^[A-Z]$/.test(upper);
  const isDigit = /^[0-9]$/.test(upper);

  if (region === 'HK') {
    return slotIndex <= 1 ? isLetter : isDigit;
  }
  if (region === 'MO') {
    return slotIndex === 0 ? isLetter : isDigit;
  }

  // CN：大陆号牌（slotIndex 为省市前缀后的 0..4 或新能源 0..5）
  const maxIndex = isNewEnergy ? 5 : 4;
  if (slotIndex < 0 || slotIndex > maxIndex) return false;

  if (CN_SPECIAL_SUFFIX_CHARS.has(upper)) {
    // 挂/学/警/港/澳 仅普通号牌最后一位允许
    return !isNewEnergy && slotIndex === 4;
  }

  if (isNewEnergy) {
    // 大陆新能源号牌（后 6 位）：小型车首位(0)或大型车末位(5)通常为 D/F 等字母，其余中间位必须为数字
    if (slotIndex >= 1 && slotIndex <= 4) {
      return isDigit || (slotIndex === 1 && isLetter);
    }
    return isLetter || isDigit;
  }

  return isLetter || isDigit;
}

/** 校验完整车牌号是否合法（含大陆普通/新能源/特种尾标及港澳格式） */
export function isValidPlateNumber(plate: string, region?: PlateRegion): boolean {
  const clean = cleanPlateRaw(plate);
  if (!clean) return false;

  if (region === 'HK') {
    return /^[A-HJ-NP-Z]{2}\d{1,4}$/.test(clean);
  }
  if (region === 'MO') {
    return /^M[A-HJ-NP-Z]\d{4}$/.test(clean);
  }

  const cnOrdinary = /^[京津沪渝冀豫云辽黑湘皖鲁新苏浙赣鄂桂甘晋蒙陕吉闽贵粤青藏川宁琼][A-HJ-NP-Z][A-HJ-NP-Z0-9]{4}[A-HJ-NP-Z0-9挂学警港澳]$/.test(clean);
  const cnNewEnergy = /^[京津沪渝冀豫云辽黑湘皖鲁新苏浙赣鄂桂甘晋蒙陕吉闽贵粤青藏川宁琼][A-HJ-NP-Z](?:[DF][A-HJ-NP-Z0-9]\d{4}|\d{5}[DF])$/.test(clean);

  if (region === 'CN') return cnOrdinary || cnNewEnergy;

  return cnOrdinary || cnNewEnergy || /^[A-HJ-NP-Z]{2}\d{4}$/.test(clean) || /^M[A-HJ-NP-Z]\d{4}$/.test(clean);
}
