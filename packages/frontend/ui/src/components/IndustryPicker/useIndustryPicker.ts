import { createSignal, createMemo, untrack, onSettled, createEffect, batch } from '../../utils/solidCompat';
import { IndustryPickerProps, IndustryProfile } from './types';
import { resolveIcon, resolveVariant, getThemeClasses, groupIndustries } from './utils';
import { xmZVar } from '@xmcore/tokens';
// pinyin will be loaded dynamically to avoid bundle bloating
let pinyinFn: any = null;

export function useIndustryPicker(props: IndustryPickerProps) {
  const [internalOpen, setInternalOpen] = createSignal(false);
  const open = () => (props.open !== undefined ? props.open : internalOpen());
  const setOpen = (val: boolean) => {
    if (val && typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('xm:close-header-dropdowns', { detail: { except: 'industry' } }));
    }
    if (props.onOpenChange) props.onOpenChange(val);
    setInternalOpen(val);
  };
  const [loading, setLoading] = createSignal(false);
  const [fetchedIndustries, setFetchedIndustries] = createSignal<IndustryProfile[]>([]);
  const industries = createMemo(() => (Array.isArray(props.industries) && props.industries.length > 0 ? props.industries : fetchedIndustries()));
  const setIndustries = (list: IndustryProfile[]) => setFetchedIndustries(list);
  const [activeId, setActiveId] = createSignal('');
  const [searchKeyword, setSearchKeyword] = createSignal('');
  const [pinyinLoaded, setPinyinLoaded] = createSignal(Boolean(pinyinFn));
  const [hoveredLetter, setHoveredLetter] = createSignal<string | null>(null);
  const [selectedGroupExpanded, setSelectedGroupExpanded] = createSignal(false);
  /** Feature Gate: 筛选标签页 — 全部 / 已开通 / 未解锁 */
  const [filterTab, setFilterTab] = createSignal<'all' | 'activated' | 'locked'>('all');
  const [pendingIndustry, setPendingIndustry] = createSignal<IndustryProfile | null>(null);

  /** Feature Gate: 判断某行业是否因配额限制而被锁定（未达上限时允许自由选择） */
  const isItemLocked = (id: string): boolean => {
    if (!props.quota || props.quota.max < 0) return false;
    if (id === 'sys_general' || id === '通用行业') return false;
    if (props.quota.activatedIds.includes(id)) return false;
    const customCount = props.quota.usedCount !== undefined
      ? props.quota.usedCount
      : props.quota.activatedIds.filter(i => i && i !== 'sys_general' && i !== '通用行业').length;
    return customCount >= props.quota.max;
  };

  /** 拉取行业数据 */
  const fetchData = async () => {
    if (!props.onFetch) return;
    const silent = untrack(() => industries()).length > 0;
    if (!silent) setLoading(true);
    try {
      const res = await props.onFetch();
      if (res && res.profiles) {
        batch(() => {
          if (res.active_id) setActiveId(res.active_id);
          setIndustries(res.profiles);
        });
      }
    } catch (e) {
      console.error('[IndustryPicker] Failed to fetch industries', e);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  onSettled(() => {
    if (props.autoFetch !== false) fetchData();
    if (!pinyinFn) {
      import('pinyin-pro').then(mod => {
        pinyinFn = mod.pinyin;
        setPinyinLoaded(true);
      }).catch(err => console.warn('Failed to load pinyin-pro dynamically:', err));
    }

    const handleIndustryChange = () => fetchData();
    window.addEventListener('industry-changed', handleIndustryChange);

    const handleRequestSelect = (e: any) => {
      if (!props.inline) return;
      const id = e.detail?.id;
      if (!id) return;
      const performAction = () => {
        const ind = industries().find(i => i.id === id);
        if (ind) {
          handleSelect(ind);
          setTimeout(() => scrollToId(id), 150);
        }
      };
      if (industries().length > 0) performAction();
      else void fetchData().then(performAction);
    };

    const handleCloseDropdowns = (e?: Event) => {
      const detail = (e as CustomEvent<{ except?: string }> | undefined)?.detail;
      if (!detail?.except || detail.except !== 'industry') setOpen(false);
    };
    window.addEventListener('xm:close-header-dropdowns', handleCloseDropdowns as EventListener);
    window.addEventListener('show-upgrade-modal', handleCloseDropdowns as EventListener);
    window.addEventListener('close-global-dropdowns', handleCloseDropdowns as EventListener);
    window.addEventListener('xm-open-subscription', handleCloseDropdowns as EventListener);
    window.addEventListener('request-select-industry', handleRequestSelect);
    return () => {
      window.removeEventListener('xm:close-header-dropdowns', handleCloseDropdowns as EventListener);
      window.removeEventListener('show-upgrade-modal', handleCloseDropdowns as EventListener);
      window.removeEventListener('close-global-dropdowns', handleCloseDropdowns as EventListener);
      window.removeEventListener('xm-open-subscription', handleCloseDropdowns as EventListener);
      window.removeEventListener('request-select-industry', handleRequestSelect);
      window.removeEventListener('industry-changed', handleIndustryChange);
    };
  });

  let scrollContainer: HTMLDivElement | undefined;

  const targetActiveInd = createMemo(() => {
    const currentName = Array.isArray(props.value) ? props.value[0] : props.value;
    const currentId = activeId();
    let ind = (currentName ? industries().find(i => i.name === currentName) : null)
      || (currentId ? industries().find(i => i.id === currentId) : null);
    if (!ind && props.placeholder) {
      const match = props.placeholder.match(/[（(](.*?)[)）]/);
      if (match && match[1]) ind = industries().find(i => i.name === match[1].trim()) || null;
    }
    return ind;
  });

  const scrollToId = (id: string, retries = 0) => {
    if (!id || typeof window === 'undefined') return;
    requestAnimationFrame(() => {
      if (!scrollContainer) {
        if (retries < 8 && open()) {
          setTimeout(() => scrollToId(id, retries + 1), 50);
        }
        return;
      }
      const el = scrollContainer.querySelector(`[data-ipicker-id="${id}"]`) as HTMLElement;
      if (el) {
        const containerRect = scrollContainer.getBoundingClientRect();
        const elRect = el.getBoundingClientRect();
        const delta =
          elRect.top + elRect.height / 2 - (containerRect.top + containerRect.height / 2);
        const max = Math.max(0, scrollContainer.scrollHeight - scrollContainer.clientHeight);
        const next = scrollContainer.scrollTop + delta;
        scrollContainer.scrollTop = Math.min(max, Math.max(0, next));
      } else if (retries < 8 && open()) {
        setTimeout(() => scrollToId(id, retries + 1), 50);
      }
    });
  };

  const scrollToSelected = () => {
    const ind = targetActiveInd();
    if (ind) scrollToId(ind.id);
  };

  createEffect(
    () => ({ isOpen: open(), inline: props.inline }),
    ({ isOpen, inline }) => {
      if (!isOpen && !inline) return;
      if (untrack(() => industries()).length > 0) {
        scrollToSelected();
      } else {
        void fetchData().then(() => setTimeout(scrollToSelected, 50));
      }
    }
  );

  const groupedIndustries = createMemo(() => {
    pinyinLoaded();
    return groupIndustries({
      industries: industries(),
      keyword: searchKeyword().toLowerCase().trim(),
      filterTab: filterTab(),
      quota: props.quota,
      value: props.value,
      mode: props.mode,
      pinyinFn
    });
  });

  const targetActiveLetter = createMemo(() => {
    const ind = targetActiveInd();
    if (!ind) return null;
    const group = groupedIndustries().find(g => g.items.some(item => item.id === ind.id));
    return group ? group.letter : null;
  });

  const availableLetters = createMemo(() => groupedIndustries().map(g => g.letter));

  const scrollToLetter = (letter: string) => {
    setHoveredLetter(letter);
    const el = document.getElementById(`ipicker-group-${letter}`);
    if (el && scrollContainer) {
      scrollContainer.scrollTop = el.offsetTop;
    } else if (el) {
      el.scrollIntoView({ behavior: 'instant', block: 'start' });
    }
    setTimeout(() => setHoveredLetter(null), 800);
  };

  const handleSelect = (ind: IndustryProfile) => {
    if (isItemLocked(ind.id)) {
      setOpen(false);
      if (props.quota?.onManage) props.quota.onManage();
      else props.quota?.onUpgrade?.();
      return;
    }
    if (props.mode === 'multiple') {
      const currentVals = Array.isArray(props.value) ? props.value : [];
      const nextVals = currentVals.includes(ind.name)
        ? currentVals.filter(v => v !== ind.name)
        : (props.maxSelection && currentVals.length >= props.maxSelection)
          ? currentVals
          : [...currentVals, ind.name];
      const nextProfiles = industries().filter(i => nextVals.includes(i.name));
      if (props.onChange) props.onChange(nextVals, nextProfiles.map(i => i.id), nextProfiles);
      return;
    }

    if (props.inline) {
      if (props.onChange) props.onChange(ind.name, ind.id, ind);
      return;
    }

    if (isSelected(ind.name)) {
      setOpen(false);
      setSearchKeyword('');
      return;
    }

    if (props.confirmOnSwitch) {
      setPendingIndustry(ind);
    } else {
      if (props.onChange) props.onChange(ind.name, ind.id, ind);
      setOpen(false);
      setSearchKeyword('');
    }
  };

  const confirmSwitch = () => {
    const ind = pendingIndustry();
    if (!ind) return;
    setPendingIndustry(null);
    if (props.onChange) props.onChange(ind.name, ind.id, ind);
    setOpen(false);
    setSearchKeyword('');
  };

  const isSelected = (name: string) => {
    if (props.mode === 'multiple') {
      return Array.isArray(props.value) && props.value.includes(name);
    }
    if (props.value === name) return true;
    if (!props.value) {
      const target = targetActiveInd();
      if (target && target.name === name) return true;
    }
    return false;
  };

  const triggerDisplay = createMemo(() => {
    const selectedInd = targetActiveInd();
    const hasValue = Array.isArray(props.value) ? props.value.length > 0 : !!props.value;
    
    let defaultIcon = 'i-carbon-tag';
    let defaultText = props.placeholder || '选择行业';
    if (!hasValue && props.fallbackOption) {
      defaultIcon = props.fallbackOption.icon || 'i-carbon-network-3';
      defaultText = props.fallbackOption.label;
    }

    return {
      icon: selectedInd ? resolveIcon(selectedInd.icon, selectedInd.name) : defaultIcon,
      text: (Array.isArray(props.value) ? props.value.join(', ') : props.value) || defaultText,
      hasValue
    };
  });

  const variant = () => resolveVariant(props.variant);
  
  const themeClasses = createMemo(() => getThemeClasses(variant(), open(), props.inline));

  return {
    open, setOpen, loading, searchKeyword, setSearchKeyword,
    hoveredLetter, selectedGroupExpanded, filterTab, setFilterTab,
    pendingIndustry, setPendingIndustry, isItemLocked, groupedIndustries,
    availableLetters, scrollToLetter, handleSelect, confirmSwitch,
    isSelected, triggerDisplay, themeClasses, targetActiveLetter,
    scrollToSelected,
    setScrollContainer: (el: HTMLDivElement | undefined) => { scrollContainer = el; }
  };
}
