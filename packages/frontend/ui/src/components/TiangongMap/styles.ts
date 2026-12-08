const TDT_KEY = import.meta.env.VITE_TIANDITU_KEY || '08c10c1c000eb880ba1440b44714b156';
const TDT_TILE_URL = import.meta.env.VITE_TIANDITU_TILE_URL || 'https://t{s}.tianditu.gov.cn';

export const getTiandituTileUrls = (type: 'vec_w' | 'img_w' = 'vec_w'): string[] => {
  const isDev = import.meta.env.DEV;
  if (isDev) {
    return [`/tianditu-tile/${type}/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=${type.split('_')[0]}&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=${TDT_KEY}`];
  }
  return ['0', '1', '2', '3', '4', '5', '6', '7'].map(sub => {
    const host = TDT_TILE_URL.replace('{s}', sub);
    return `${host}/${type}/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=${type.split('_')[0]}&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=${TDT_KEY}`;
  });
};

export const getTiandituAnnoUrls = (type: 'cva_w' | 'cia_w' = 'cva_w'): string[] => {
  const isDev = import.meta.env.DEV;
  if (isDev) {
    return [`/tianditu-tile/${type}/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=${type.split('_')[0]}&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=${TDT_KEY}`];
  }
  return ['0', '1', '2', '3', '4', '5', '6', '7'].map(sub => {
    const host = TDT_TILE_URL.replace('{s}', sub);
    return `${host}/${type}/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=${type.split('_')[0]}&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=${TDT_KEY}`;
  });
};

export const MAP_GLYPHS = 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf';
export const MAP_SPRITE = 'https://tiles.openfreemap.org/sprites/ofm_f384/ofm';

export function buildStyle(theme: 'dark' | 'light'): any {
  return theme === 'dark' ? buildXuanmoStyle() : buildXuanzhiStyle();
}

export const FREE_AMAP_TILES = ['01', '02', '03', '04'].map(
  (s) => `https://webrd${s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}`
);

export function buildXuanmoStyle(): any {
  return {
    version: 8,
    glyphs: MAP_GLYPHS,
    sprite: MAP_SPRITE,
    sources: {
      basemap: {
        type: 'raster',
        tiles: FREE_AMAP_TILES,
        tileSize: 256,
        attribution: '© AutoNavi'
      }
    },
    layers: [
      {
        id: 'basemap',
        type: 'raster',
        source: 'basemap',
        paint: {
          'raster-opacity': 0.92,
          'raster-brightness-min': 0.0,
          'raster-brightness-max': 0.42,
          'raster-contrast': 0.25,
          'raster-saturation': -0.35
        }
      }
    ],
  };
}

export function buildXuanzhiStyle(): any {
  return {
    version: 8,
    glyphs: MAP_GLYPHS,
    sprite: MAP_SPRITE,
    sources: {
      basemap: {
        type: 'raster',
        tiles: FREE_AMAP_TILES,
        tileSize: 256,
        attribution: '© AutoNavi'
      }
    },
    layers: [
      {
        id: 'basemap',
        type: 'raster',
        source: 'basemap',
        paint: {
          'raster-opacity': 0.95
        }
      }
    ],
  };
}
