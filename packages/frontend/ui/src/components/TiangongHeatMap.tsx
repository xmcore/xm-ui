import { onCleanup, useContext, createEffect, createTrackedEffect } from '../utils/solidCompat';
import { MapContext } from './MapContext';
export interface TiangongHeatMapProps {
  /** 数据点列表: [longitude, latitude, weight][] */
  data: [number, number, number][];
  /** 唯一标识 */
  id?: string;
  /** 热力图半径 */
  radius?: number;
  /** 热力图强度 */
  intensity?: number;
}

/**
 * TiangongHeatMap — 极速热力图组件
 * 支持 WebGL 加速渲染十万级数据点
 */
export function TiangongHeatMap(props: TiangongHeatMapProps) {
  const ctx = useContext(MapContext);
  const layerId = props.id || 'jiuzhou-heatmap-layer';
  const sourceId = props.id || 'jiuzhou-heatmap-source';

  createTrackedEffect(() => {
    const map = ctx?.map();
    if (!map) return;

    const features = props.data.map(([lon, lat, weight]) => ({
      type: 'Feature',
      properties: { weight: weight || 1 },
      geometry: { type: 'Point', coordinates: [lon, lat] }
    }));

    const geojsonData = {
      type: 'FeatureCollection',
      features
    };

    if (map.getSource(sourceId)) {
      (map.getSource(sourceId) as any).setData(geojsonData);
    } else {
      map.addSource(sourceId, {
        type: 'geojson',
        data: geojsonData
      });

      map.addLayer({
        id: layerId,
        type: 'heatmap',
        source: sourceId,
        maxzoom: 15,
        paint: {
          // 增加热力图权重
          'heatmap-weight': ['interpolate', ['linear'], ['get', 'weight'], 0, 0, 6, 1],
          // 随缩放级别调整强度
          'heatmap-intensity': ['interpolate', ['linear'], ['zoom'], 0, 1, 15, 3],
          // 颜色梯度
          'heatmap-color': [
            'interpolate',
            ['linear'],
            ['heatmap-density'],
            0, 'rgba(0,0,255,0)',
            0.2, 'rgb(0,255,255)',
            0.4, 'rgb(0,255,0)',
            0.6, 'rgb(255,255,0)',
            0.8, 'rgb(255,0,0)'
          ],
          // 半径
          'heatmap-radius': ['interpolate', ['linear'], ['zoom'], 0, 2, 15, 20],
          // 透明度
          'heatmap-opacity': 0.8
        }
      });
    }
  });

  // 更新半径和强度
  createTrackedEffect(() => {
    const map = ctx?.map();
    if (!map || !map.getLayer(layerId)) return;
    
    if (props.radius !== undefined) {
        map.setPaintProperty(layerId, 'heatmap-radius', props.radius);
    }
    if (props.intensity !== undefined) {
        map.setPaintProperty(layerId, 'heatmap-intensity', props.intensity);
    }
  });

  onCleanup(() => {
    const map = ctx?.map();
    if (map) {
      if (map.getLayer(layerId)) map.removeLayer(layerId);
      if (map.getSource(sourceId)) map.removeSource(sourceId);
    }
  });

  return null;
}
