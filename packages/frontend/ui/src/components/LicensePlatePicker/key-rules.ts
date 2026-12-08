import { isPlateSlotKeyAllowed, type PlateRegion } from '@xmcore/utils';

export function isKeyDisabledHelper(
  key: string,
  activeRegion: PlateRegion,
  activeSlot: number,
  isNewEnergy = false,
) {
  return !isPlateSlotKeyAllowed(key, activeRegion, activeSlot, isNewEnergy);
}
