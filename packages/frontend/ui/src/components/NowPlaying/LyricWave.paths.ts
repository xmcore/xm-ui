export const DEFAULT_LYRIC_COLORS = [
  'rgba(124, 77, 255, 0.85)',
  'rgba(186, 104, 200, 0.85)',
  'rgba(255, 64, 129, 0.85)'
];

export function getLyricArcPaths(isNebula: boolean = false) {
  const viewBox = isNebula ? '0 0 640 640' : '0 0 520 520';
  const cx = isNebula ? 320 : 260;
  const cy = isNebula ? 320 : 260;
  const circleR = isNebula ? 255 : 215;

  const innerArcD = isNebula ? 'M 112,320 A 208,208 0 0,1 528,320' : 'M 75,260 A 185,185 0 0,1 445,260';
  const middleArcD = isNebula ? 'M 76,320 A 244,244 0 0,1 564,320' : 'M 42,260 A 218,218 0 0,1 478,260';
  const outerArcD = isNebula ? 'M 40,320 A 280,280 0 0,1 600,320' : 'M 10,260 A 250,250 0 0,1 510,260';

  const bottomInnerD = isNebula ? 'M 112,320 A 208,208 0 0,0 528,320' : 'M 75,260 A 185,185 0 0,0 445,260';
  const bottomMiddleD = isNebula ? 'M 76,320 A 244,244 0 0,0 564,320' : 'M 42,260 A 218,218 0 0,0 478,260';
  const bottomOuterD = isNebula ? 'M 40,320 A 280,280 0 0,0 600,320' : 'M 10,260 A 250,250 0 0,0 510,260';

  return {
    viewBox,
    cx,
    cy,
    circleR,
    innerArcD,
    middleArcD,
    outerArcD,
    bottomInnerD,
    bottomMiddleD,
    bottomOuterD,
  };
}
