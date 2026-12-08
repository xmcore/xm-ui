import { createSignal, createMemo, createEffect } from 'solid-js';
import {
  CN_PROVINCE_SHORTS,
  PLATE_RULES,
  formatPlateNumber,
  isPlateSlotKeyAllowed,
  parsePlateNumber,
  resolveProvinceCode,
  type PlateRegion,
} from '@xmcore/utils';
import { PROVINCE_CITIES_CACHE, processProvinceGeoJson } from './geo-utils';
import type { CityGeoFeature, LicensePlatePickerProps } from './types';

const CN_PROVINCE_SET = new Set(CN_PROVINCE_SHORTS);

export function useLicensePlate(props: LicensePlatePickerProps) {
  const [open, setOpen] = createSignal(false);
  const [provinceShort, setProvinceShort] = createSignal('粤');
  const [cityLetter, setCityLetter] = createSignal('B');
  const [plateNumber, setPlateNumber] = createSignal('');
  const [isNewEnergy, setIsNewEnergy] = createSignal(false);
  const [selectedProvCode, setSelectedProvCode] = createSignal('44');
  const [activeSlot, setActiveSlot] = createSignal(0);
  const [hoveredProv, setHoveredProv] = createSignal<{ name: string; short: string } | null>(null);
  const [activeRegion, setActiveRegion] = createSignal<PlateRegion>(props.region || 'CN');
  const [viewMode, setViewMode] = createSignal<'china' | 'province'>('china');
  const [citySelectMode, setCitySelectMode] = createSignal<'map' | 'list'>(props.defaultCitySelectMode || 'map');
  const [hoveredCity, setHoveredCity] = createSignal<{ name: string; letter: string } | null>(null);
  const [provinceCities, setProvinceCities] = createSignal<CityGeoFeature[]>([]);
  const [loadingCities, setLoadingCities] = createSignal(false);

  const triggerChange = (reg: PlateRegion, prov: string, letter: string, num: string) => {
    props.onChange?.(formatPlateNumber(reg, prov, letter, num));
  };

  // 同步外部 region 变化
  let lastPropRegion: PlateRegion | undefined = props.region;
  createEffect(
    () => props.region,
    (reg) => {
      if (reg && reg !== lastPropRegion) {
        lastPropRegion = reg;
        switchRegion(reg);
      }
    },
  );

  // 同步外部 value 变化
  createEffect(
    () => props.value,
    (val) => {
      if (!val) {
        setPlateNumber('');
        return;
      }
      const parsed = parsePlateNumber(val, activeRegion());
      setProvinceShort(parsed.provinceShort);
      setCityLetter(parsed.cityLetter);
      setPlateNumber(parsed.plateNumber);
      setIsNewEnergy(parsed.isNewEnergy);
      setSelectedProvCode(parsed.provinceCode);
    },
  );

  // 按需加载省内城市轮廓（离线或失败自动静默切为列表，不阻塞输入）
  createEffect(
    () => ({ provCode: selectedProvCode(), mode: citySelectMode(), reg: activeRegion() }),
    ({ provCode, mode, reg }) => {
      if (!provCode || mode !== 'map' || reg !== 'CN') return;
      const citiesRule = PLATE_RULES[provCode] || [];
      if (new Set(citiesRule.map((c) => c.cityName)).size <= 1) {
        setCitySelectMode('list');
        return;
      }
      if (PROVINCE_CITIES_CACHE.has(provCode)) {
        setProvinceCities(PROVINCE_CITIES_CACHE.get(provCode)!);
        return;
      }
      setLoadingCities(true);
      setProvinceCities([]);
      fetch(`https://geo.datav.aliyun.com/areas_v3/bound/${provCode}0000_full.json`)
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.json();
        })
        .then((geoJson) => {
          const cities = processProvinceGeoJson(geoJson, provCode);
          if (cities.length > 0) {
            PROVINCE_CITIES_CACHE.set(provCode, cities);
            setProvinceCities(cities);
          } else {
            setCitySelectMode('list');
          }
        })
        .catch(() => {
          setCitySelectMode('list');
        })
        .finally(() => setLoadingCities(false));
    },
  );

  const currentCities = createMemo(() => PLATE_RULES[selectedProvCode()] || []);
  const maxLen = () => (activeRegion() === 'CN' ? (isNewEnergy() ? 6 : 5) : activeRegion() === 'HK' ? 6 : 4);

  const switchRegion = (reg: PlateRegion) => {
    setActiveRegion(reg);
    setPlateNumber('');
    setActiveSlot(0);
    setIsNewEnergy(false);
    if (reg === 'CN') {
      setViewMode('china');
      setProvinceShort('粤');
      setCityLetter('B');
      setSelectedProvCode('44');
      triggerChange('CN', '粤', 'B', '');
    } else if (reg === 'HK') {
      setProvinceShort('');
      setCityLetter('');
      triggerChange('HK', '', '', '');
    } else {
      setProvinceShort('M');
      setCityLetter('P');
      triggerChange('MO', 'M', 'P', '');
    }
  };

  const handleProvinceSelect = (code: string, short: string) => {
    setSelectedProvCode(code);
    setProvinceShort(short);
    setViewMode('province');
    const cities = PLATE_RULES[code] || [];
    const nextLetter = cities[0]?.letter || 'A';
    setCityLetter(nextLetter);
    triggerChange('CN', short, nextLetter, plateNumber());
  };

  const handleCitySelect = (letter: string) => {
    setCityLetter(letter);
    triggerChange(activeRegion(), provinceShort(), letter, plateNumber());
    setActiveSlot(0);
    setViewMode('china');
    // 不强制关闭弹窗，保持输入心流继续录入数字
  };

  const toggleNewEnergy = () => {
    if (activeRegion() !== 'CN') return;
    const next = !isNewEnergy();
    setIsNewEnergy(next);
    const trimmed = !next && plateNumber().length > 5 ? plateNumber().slice(0, 5) : plateNumber();
    setPlateNumber(trimmed);
    setActiveSlot(Math.min(trimmed.length, next ? 5 : 4));
    triggerChange('CN', provinceShort(), cityLetter(), trimmed);
  };

  const isKeyDisabled = (key: string) => !isPlateSlotKeyAllowed(key, activeRegion(), activeSlot(), isNewEnergy());

  const handleKeyClick = (key: string) => {
    if (props.disabled) return;
    const limit = maxLen();
    const currentNum = plateNumber();

    if (key === 'ENTER') {
      setOpen(false);
      return;
    }
    if (key === 'CLEAR') {
      setPlateNumber('');
      setActiveSlot(0);
      triggerChange(activeRegion(), provinceShort(), cityLetter(), '');
      return;
    }
    if (key === 'BACKSPACE') {
      if (currentNum.length === 0) return;
      const idx = Math.min(activeSlot(), currentNum.length - 1);
      const nextNum = currentNum.slice(0, idx) + currentNum.slice(idx + 1);
      setPlateNumber(nextNum);
      setActiveSlot(Math.max(0, idx - 1));
      triggerChange(activeRegion(), provinceShort(), cityLetter(), nextNum);
      return;
    }
    if (isKeyDisabled(key)) return;

    const slot = activeSlot();
    const upper = key.toUpperCase();
    const chars = currentNum.split('');
    if (slot < chars.length) {
      chars[slot] = upper;
    } else if (chars.length < limit) {
      chars.push(upper);
    } else {
      return;
    }
    const nextNum = chars.join('').slice(0, limit);
    setPlateNumber(nextNum);
    setActiveSlot(Math.min(limit - 1, slot + 1));
    triggerChange(activeRegion(), provinceShort(), cityLetter(), nextNum);
  };

  /** 物理键盘直输支持 */
  const handlePhysicalKeyDown = (e: KeyboardEvent) => {
    if (props.disabled || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Escape') {
      setOpen(false);
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      setOpen(false);
      return;
    }
    if (e.key === 'Backspace') {
      e.preventDefault();
      handleKeyClick('BACKSPACE');
      return;
    }
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setActiveSlot(Math.max(0, activeSlot() - 1));
      return;
    }
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      setActiveSlot(Math.min(maxLen() - 1, activeSlot() + 1));
      return;
    }
    const k = e.key.trim();
    if (k.length !== 1) return;
    if (activeRegion() === 'CN' && CN_PROVINCE_SET.has(k)) {
      e.preventDefault();
      const code = resolveProvinceCode(k);
      setProvinceShort(k);
      setSelectedProvCode(code);
      triggerChange('CN', k, cityLetter(), plateNumber());
      return;
    }
    const upper = k.toUpperCase();
    if (/^[A-Z0-9]$/.test(upper) || ['港', '澳', '学', '警', '挂'].includes(upper)) {
      e.preventDefault();
      handleKeyClick(upper);
    }
  };

  /** 粘贴完整车牌号自动解析填充 */
  const handlePasteText = (text: string) => {
    if (props.disabled || !text) return;
    const parsed = parsePlateNumber(text, activeRegion());
    setActiveRegion(parsed.region);
    setProvinceShort(parsed.provinceShort);
    setCityLetter(parsed.cityLetter);
    setPlateNumber(parsed.plateNumber);
    setIsNewEnergy(parsed.isNewEnergy);
    setSelectedProvCode(parsed.provinceCode);
    setActiveSlot(Math.min(parsed.plateNumber.length, parsed.isNewEnergy ? 5 : 4));
    triggerChange(parsed.region, parsed.provinceShort, parsed.cityLetter, parsed.plateNumber);
  };

  const formattedValue = () => {
    if (!plateNumber() && !props.value) return '';
    return formatPlateNumber(activeRegion(), provinceShort(), cityLetter(), plateNumber());
  };

  return {
    open,
    setOpen,
    provinceShort,
    cityLetter,
    plateNumber,
    isNewEnergy,
    selectedProvCode,
    activeSlot,
    setActiveSlot,
    hoveredProv,
    setHoveredProv,
    activeRegion,
    switchRegion,
    viewMode,
    setViewMode,
    citySelectMode,
    setCitySelectMode,
    hoveredCity,
    setHoveredCity,
    provinceCities,
    loadingCities,
    currentCities,
    handleProvinceSelect,
    handleCitySelect,
    toggleNewEnergy,
    isKeyDisabled,
    handleKeyClick,
    handlePhysicalKeyDown,
    handlePasteText,
    formattedValue,
  };
}
