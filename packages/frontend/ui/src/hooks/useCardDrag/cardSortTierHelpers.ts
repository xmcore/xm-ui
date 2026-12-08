export const VIP_TIER_PRIORITY: Record<string, number> = {
  basic: 1,
  pro: 2,
  flagship: 3,
  addon: 4,
};

export function getTierPriority(tier?: string): number {
  if (!tier) return 1;
  const normalized = tier.toLowerCase();
  if (normalized.includes('flagship') || normalized.includes('旗舰')) return 3;
  if (normalized.includes('pro') || normalized.includes('专业')) return 2;
  if (normalized.includes('addon') || normalized.includes('增值')) return 4;
  return 1;
}

export function sortItemsByDefaultTier<T>(
  items: T[],
  getTier?: (item: T) => string | undefined,
  _getId?: (item: T) => string
): T[] {
  const originalIndexMap = new Map<any, number>();
  items.forEach((it, idx) => originalIndexMap.set(it, idx));
  return [...items].sort((a, b) => {
    const tierA = getTier ? getTier(a) : (a as any)?.vipTier;
    const tierB = getTier ? getTier(b) : (b as any)?.vipTier;
    const pA = getTierPriority(tierA), pB = getTierPriority(tierB);
    if (pA !== pB) return pA - pB;
    const orderA = (a as any)?.order, orderB = (b as any)?.order;
    if (typeof orderA === 'number' && typeof orderB === 'number') {
      if (orderA !== orderB) return orderA - orderB;
    } else if (typeof orderA === 'number') return -1;
    else if (typeof orderB === 'number') return 1;
    return (originalIndexMap.get(a) ?? 0) - (originalIndexMap.get(b) ?? 0);
  });
}
