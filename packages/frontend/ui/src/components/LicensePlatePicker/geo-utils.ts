import { CityGeoFeature } from './types';
import { PLATE_RULES } from '../../data/plate-rules';
export const PROVINCE_CITIES_CACHE = new Map<string, CityGeoFeature[]>();

export function extractLargestPolygon(geometry: any) {
  if (!geometry) return [];
  let polygons = [];
  if (geometry.type === 'Polygon') {
    polygons = [geometry.coordinates[0]];
  } else if (geometry.type === 'MultiPolygon') {
    polygons = geometry.coordinates.map((poly: any) => poly[0]);
  }
  let largest = polygons[0] || [];
  for (const p of polygons) {
    if (p.length > largest.length) largest = p;
  }
  return largest;
}

export function processProvinceGeoJson(geoJson: any, provCode: string): CityGeoFeature[] {
  const features = geoJson.features || [];
  const citiesRule = PLATE_RULES[provCode] || [];

  const validFeatures = features.map((f: any) => {
    const rawCoords = extractLargestPolygon(f.geometry);
    const adcode = String(f.properties.adcode || '');
    const name = f.properties.name || '';
    
    const matchRule = citiesRule.find(rule => 
      name.startsWith(rule.cityName) || rule.cityName.startsWith(name)
    );
    const letter = matchRule ? matchRule.letter : '';

    return {
      adcode,
      name,
      rawCoords,
      letter
    };
  }).filter((f: any) => f.rawCoords.length > 0 && f.letter);

  if (validFeatures.length === 0) return [];

  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const f of validFeatures) {
    for (const [lon, lat] of f.rawCoords) {
      if (lon < minX) minX = lon;
      if (lon > maxX) maxX = lon;
      if (lat < minY) minY = lat;
      if (lat > maxY) maxY = lat;
    }
  }

  const w = maxX - minX || 1;
  const h = maxY - minY || 1;
  const SIZE = 100;
  const PADDING = 3;
  const usable = SIZE - PADDING * 2;
  const scale = usable / Math.max(w, h);
  const offsetX = PADDING + (usable - w * scale) / 2;
  const offsetY = PADDING + (usable - h * scale) / 2;

  return validFeatures.map((f: any) => {
    const simplifyPolygon = (coords: any[], maxPoints = 50) => {
      if (coords.length <= maxPoints) return coords;
      const step = Math.ceil(coords.length / maxPoints);
      const result = [];
      for (let i = 0; i < coords.length; i += step) {
        result.push(coords[i]);
      }
      if (result[result.length - 1] !== coords[coords.length - 1]) {
        result.push(coords[coords.length - 1]);
      }
      return result;
    };

    const simplified = simplifyPolygon(f.rawCoords, 50);

    const points = simplified.map(([lon, lat]) => {
      const x = (lon - minX) * scale + offsetX;
      const y = (maxY - lat) * scale + offsetY;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });

    const path = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p}`).join(' ') + 'Z';

    let sumLon = 0, sumLat = 0;
    for (const [lon, lat] of f.rawCoords) {
      sumLon += lon;
      sumLat += lat;
    }
    const centerLon = sumLon / f.rawCoords.length;
    const centerLat = sumLat / f.rawCoords.length;

    const textX = (centerLon - minX) * scale + offsetX;
    const textY = (maxY - centerLat) * scale + offsetY;

    return {
      adcode: f.adcode,
      name: f.name,
      path,
      letter: f.letter,
      textX: parseFloat(textX.toFixed(1)),
      textY: parseFloat(textY.toFixed(1))
    };
  });
}
