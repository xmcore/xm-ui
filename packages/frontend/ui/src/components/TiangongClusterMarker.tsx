import { onCleanup, useContext, createEffect, createTrackedEffect } from '../utils/solidCompat';
import { MapContext } from './MapContext';
export interface TiangongClusterMarkerProps {
  /** 聚合数据点列表 */
  data: { lon: number; lat: number; [key: string]: any }[];
  /** 聚合半径 */
  clusterRadius?: number;
  /** 聚合最大缩放级别 */
  clusterMaxZoom?: number;
  /** 颜色 */
  color?: string;
}

/**
 * TiangongClusterMarker — 高性能聚合点组件
 */
export function TiangongClusterMarker(props: TiangongClusterMarkerProps) {
  const ctx = useContext(MapContext);
  const sourceId = `cluster-source-${Math.random().toString(36).substr(2, 9)}`;
  const clusterLayerId = `${sourceId}-clusters`;
  const countLayerId = `${sourceId}-counts`;
  const unclusteredLayerId = `${sourceId}-unclustered`;

  createTrackedEffect(() => {
    const map = ctx?.map();
    if (!map) return;

    const geojsonData = {
      type: 'FeatureCollection',
      features: props.data.map(d => ({
        type: 'Feature',
        properties: d,
        geometry: { type: 'Point', coordinates: [d.lon, d.lat] }
      }))
    };

    if (map.getSource(sourceId)) {
      (map.getSource(sourceId) as any).setData(geojsonData);
    } else {
      map.addSource(sourceId, {
        type: 'geojson',
        data: geojsonData,
        cluster: true,
        clusterMaxZoom: props.clusterMaxZoom || 14,
        clusterRadius: props.clusterRadius || 50
      });

      // 聚合圆圈
      map.addLayer({
        id: clusterLayerId,
        type: 'circle',
        source: sourceId,
        filter: ['has', 'point_count'],
        paint: {
          'circle-color': [
            'step',
            ['get', 'point_count'],
            'rgba(20, 184, 166, 0.6)',
            100,
            'rgba(245, 158, 11, 0.6)',
            750,
            'rgba(239, 68, 68, 0.6)'
          ],
          'circle-radius': [
            'step',
            ['get', 'point_count'],
            20,
            100,
            30,
            750,
            40
          ],
          'circle-stroke-width': 2,
          'circle-stroke-color': '#fff'
        }
      });

      // 聚合数字
      map.addLayer({
        id: countLayerId,
        type: 'symbol',
        source: sourceId,
        filter: ['has', 'point_count'],
        layout: {
          'text-field': '{point_count_abbreviated}',
          'text-font': ['DIN Offc Pro Medium', 'Arial Unicode MS Bold'],
          'text-size': 12
        },
        paint: {
          'text-color': '#fff'
        }
      });

      // 非聚合单点
      map.addLayer({
        id: unclusteredLayerId,
        type: 'circle',
        source: sourceId,
        filter: ['!', ['has', 'point_count']],
        paint: {
          'circle-color': props.color || '#14b8a6',
          'circle-radius': 6,
          'circle-stroke-width': 1,
          'circle-stroke-color': '#fff'
        }
      });

      // 点击聚合点缩放
      map.on('click', clusterLayerId, (e: any) => {
        const features = map.queryRenderedFeatures(e.point, { layers: [clusterLayerId] });
        const clusterId = features[0].properties.cluster_id;
        (map.getSource(sourceId) as any).getClusterExpansionZoom(clusterId, (err: any, zoom: any) => {
          if (err) return;
          map.easeTo({
            center: features[0].geometry.coordinates,
            zoom: zoom
          });
        });
      });
    }
  });

  onCleanup(() => {
    const map = ctx?.map();
    if (map) {
      if (map.getLayer(clusterLayerId)) map.removeLayer(clusterLayerId);
      if (map.getLayer(countLayerId)) map.removeLayer(countLayerId);
      if (map.getLayer(unclusteredLayerId)) map.removeLayer(unclusteredLayerId);
      if (map.getSource(sourceId)) map.removeSource(sourceId);
    }
  });

  return null;
}
