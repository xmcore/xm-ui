import { describe, expect, it } from 'vitest';
import {
  CN_PROVINCE_SHORTS,
  PLATE_RULES,
  formatPlateNumber,
  isPlateSlotKeyAllowed,
  isValidPlateNumber,
  parsePlateNumber,
} from './plate';

describe('@xmcore/utils plate', () => {
  it('省市规则与 31 省简称完整', () => {
    expect(CN_PROVINCE_SHORTS.length).toBe(31);
    expect(PLATE_RULES['44']?.some((c) => c.letter === 'B' && c.cityName === '深圳')).toBe(true);
  });

  it('parsePlateNumber 解析大陆、新能源与港澳车牌', () => {
    const cn = parsePlateNumber('粤B·88888');
    expect(cn.region).toBe('CN');
    expect(cn.provinceShort).toBe('粤');
    expect(cn.cityLetter).toBe('B');
    expect(cn.plateNumber).toBe('88888');
    expect(cn.isNewEnergy).toBe(false);

    const ne = parsePlateNumber('京AD12345');
    expect(ne.region).toBe('CN');
    expect(ne.isNewEnergy).toBe(true);
    expect(ne.formatted).toBe('京A·D12345');

    const mo = parsePlateNumber('MP-1234', 'MO');
    expect(mo.region).toBe('MO');
    expect(mo.formatted).toBe('MP·1234');
  });

  it('isPlateSlotKeyAllowed 严格限制 I/O、特殊尾标与港澳分位', () => {
    expect(isPlateSlotKeyAllowed('I', 'CN', 0)).toBe(false);
    expect(isPlateSlotKeyAllowed('O', 'CN', 2)).toBe(false);
    expect(isPlateSlotKeyAllowed('警', 'CN', 0, false)).toBe(false);
    expect(isPlateSlotKeyAllowed('警', 'CN', 4, false)).toBe(true);
    expect(isPlateSlotKeyAllowed('警', 'CN', 5, true)).toBe(false);
    expect(isPlateSlotKeyAllowed('1', 'HK', 0)).toBe(false);
    expect(isPlateSlotKeyAllowed('A', 'HK', 0)).toBe(true);
    expect(isPlateSlotKeyAllowed('A', 'HK', 2)).toBe(false);
    expect(isPlateSlotKeyAllowed('8', 'HK', 2)).toBe(true);
  });

  it('isValidPlateNumber 与 formatPlateNumber 契约', () => {
    expect(isValidPlateNumber('粤B·88888')).toBe(true);
    expect(isValidPlateNumber('京AD12345')).toBe(true);
    expect(isValidPlateNumber('川A1234警')).toBe(true);
    expect(isValidPlateNumber('粤I12345')).toBe(false);
    expect(isValidPlateNumber('AB1234', 'HK')).toBe(true);
    expect(isValidPlateNumber('MP1234', 'MO')).toBe(true);
    expect(formatPlateNumber('CN', '川', 'a', '88888')).toBe('川A·88888');
  });
});
