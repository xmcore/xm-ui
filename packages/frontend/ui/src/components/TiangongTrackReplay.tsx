import { onCleanup, useContext, onSettled, createEffect, createTrackedEffect } from '../utils/solidCompat';
import { MapContext } from './MapContext';
export interface TiangongTrackReplayProps {
  /** 轨迹点列表: [longitude, latitude][] */
  path: [number, number][];
  /** 轨迹颜色 */
  color?: string;
  /** 轨迹宽度 */
  width?: number;
  /** 是否显示动态箭头/头部 */
  showHead?: boolean;
}

/**
 * TiangongTrackReplay — 轨迹展示组件
 */
export function TiangongTrackReplay(props: TiangongTrackReplayProps) {
  const ctx = useContext(MapContext);
  const id = `track-${Math.random().toString(36).substr(2, 9)}`;
  const lineId = `${id}-line`;
  const headId = `${id}-head`;

  createTrackedEffect(() => {
    const map = ctx?.map();
    if (!map || props.path.length < 2) return;

    const geojsonData = {
      type: 'Feature',
      properties: {},
      geometry: {
        type: 'LineString',
        coordinates: props.path
      }
    };

    if (map.getSource(id)) {
      (map.getSource(id) as any).setData(geojsonData);
    } else {
      map.addSource(id, {
        type: 'geojson',
        data: geojsonData
      });

      // 绘制轨迹线
      map.addLayer({
        id: lineId,
        type: 'line',
        source: id,
        layout: {
          'line-join': 'round',
          'line-cap': 'round'
        },
        paint: {
          'line-color': props.color || '#38bdf8',
          'line-width': props.width || 4,
          'line-opacity': 0.8
        }
      });

      if (props.showHead) {
        // 绘制终点头部（光晕效果）
        map.addLayer({
          id: headId,
          type: 'circle',
          source: id,
          filter: ['==', ['$type'], 'Point'], // 这里逻辑需要优化，通常是用另一个 Point Source
          paint: {
            'circle-radius': 6,
            'circle-color': props.color || '#38bdf8',
            'circle-stroke-width': 2,
            'circle-stroke-color': '#fff'
          }
        });
      }
    }
  });

  onCleanup(() => {
    const map = ctx?.map();
    if (map) {
      if (map.getLayer(lineId)) map.removeLayer(lineId);
      if (map.getLayer(headId)) map.removeLayer(headId);
      if (map.getSource(id)) map.removeSource(id);
    }
  });

  return null;
}
