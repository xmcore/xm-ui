import { onCleanup, createSignal, useContext, createEffect, onSettled, For, Show, createTrackedEffect } from '../utils/solidCompat';
import { MapContext } from './MapContext';
import { Button } from './Button';
export type DrawMode = 'simple_select' | 'draw_point' | 'draw_line_string' | 'draw_polygon' | 'measure_distance';

export interface DrawnFeature {
  id: string;
  type: 'Point' | 'LineString' | 'Polygon';
  coordinates: any;
  properties: any;
}

export interface TiangongDrawProps {
  /** 初始数据 */
  data?: DrawnFeature[];
  /** 变更回调 */
  onChange?: (features: DrawnFeature[]) => void;
  /** 是否显示控制栏 */
  showControls?: boolean;
  /** 可选协同 WebSocket 地址；未传入时不自动建立 WS 连接 */
  wsUrl?: string;
}

/**
 * TiangongDraw — 空间笔记与协同标绘组件
 * 
 * 提供点、线、面的绘制与测量能力。
 */
export function TiangongDraw(props: TiangongDrawProps) {
  const ctx = useContext(MapContext);
  const [mode, setMode] = createSignal<DrawMode>('simple_select');
  const [features, setFeatures] = createSignal<DrawnFeature[]>(props.data || []);
  const [activeCoords, setActiveCoords] = createSignal<any[]>([]);
  let socket: WebSocket | null = null;

  // 初始化 WebSocket 协同（仅当显式提供 wsUrl 时连接）
  onSettled(() => {
    if (!props.wsUrl) return;
    socket = new WebSocket(props.wsUrl);

    socket.onmessage = (e) => {
      try {
        const msg = JSON.parse(e.data);
        if (msg.type === 'update_features') {
          setFeatures(msg.features);
        }
      } catch (err) {
        console.error('[@xmcore/ui] Draw WS parse error:', err);
      }
    };
  });

  const syncFeatures = (newFeatures: DrawnFeature[]) => {
    setFeatures(newFeatures);
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({ type: 'update_features', features: newFeatures }));
    }
    props.onChange?.(newFeatures);
  };

  onCleanup(() => {
    socket?.close();
    const map = ctx?.map();
    if (!map) return;
    ['line', 'poly', 'point'].forEach(suffix => {
        const id = `jiuzhou-draw-${suffix}`;
        if (map.getLayer(id)) map.removeLayer(id);
    });
    if (map.getSource(sourceId)) map.removeSource(sourceId);
  });

  createTrackedEffect(() => {
    const map = ctx?.map();
    if (!map) return;

    const geojsonData = {
      type: 'FeatureCollection',
      features: features().map(f => ({
        type: 'Feature',
        id: f.id,
        geometry: { type: f.type, coordinates: f.coordinates },
        properties: f.properties
      }))
    };

    if (map.getSource(sourceId)) {
      (map.getSource(sourceId) as any).setData(geojsonData);
    } else {
      map.addSource(sourceId, { type: 'geojson', data: geojsonData });

      map.addLayer({
        id: polyLayerId,
        type: 'fill',
        source: sourceId,
        filter: ['==', ['$type'], 'Polygon'],
        paint: { 'fill-color': '#14b8a6', 'fill-opacity': 0.2 }
      });

      map.addLayer({
        id: lineLayerId,
        type: 'line',
        source: sourceId,
        filter: ['==', ['$type'], 'LineString'],
        paint: { 'line-color': '#14b8a6', 'line-width': 3 }
      });

      map.addLayer({
        id: pointLayerId,
        type: 'circle',
        source: sourceId,
        filter: ['==', ['$type'], 'Point'],
        paint: { 'circle-radius': 6, 'circle-color': '#14b8a6', 'circle-stroke-width': 2, 'circle-stroke-color': '#fff' }
      });
    }
  });

  // 处理点击绘制逻辑
  const handleMapClick = (e: any) => {
    const currentMode = mode();
    if (currentMode === 'simple_select') return;

    const coords = [e.lngLat.lng, e.lngLat.lat];

    if (currentMode === 'draw_point') {
      const newFeature: DrawnFeature = {
        id: Math.random().toString(36).substr(2, 9),
        type: 'Point',
        coordinates: coords,
        properties: {}
      };
      syncFeatures([...features(), newFeature]);
      setMode('simple_select');
    } else if (currentMode === 'draw_line_string') {
      // 简化版绘制逻辑：双击结束，单击加点 (这里演示直接添加或简单追加)
      setActiveCoords([...activeCoords(), coords]);
      // 实际上应该显示一个预览线
    }
    
    props.onChange?.(features());
  };

  createTrackedEffect(() => {
    const map = ctx?.map();
    if (!map) return;
    map.on('click', handleMapClick);
    return () => map.off('click', handleMapClick);
  });

  return (
    <Show when={props.showControls !== false}>
      <div class="absolute top-6 right-6 z-30 flex flex-col gap-2 rounded-2xl bg-[rgba(3,7,18,0.8)] p-2 backdrop-blur-xl border border-[rgba(255,255,255,0.1)] shadow-2xl">
        <Button 
          size="sm" 
          variant={mode() === 'draw_point' ? 'primary' : 'ghost'} 
          onClick={() => setMode('draw_point')}
          class="!p-2"
        >
          <div class="i-carbon-location text-lg" />
        </Button>
        <Button 
          size="sm" 
          variant={mode() === 'draw_line_string' ? 'primary' : 'ghost'} 
          onClick={() => setMode('draw_line_string')}
          class="!p-2"
        >
          <div class="i-carbon-edge-node text-lg" />
        </Button>
        <Button 
          size="sm" 
          variant={mode() === 'draw_polygon' ? 'primary' : 'ghost'} 
          onClick={() => setMode('draw_polygon')}
          class="!p-2"
        >
          <div class="i-carbon-polygon text-lg" />
        </Button>
        <div class="h-px bg-[rgba(255,255,255,0.05)] my-1" />
        <Button 
          size="sm" 
          variant="ghost" 
          onClick={() => syncFeatures([])}
          class="!p-2 text-rose-400 hover:text-rose-300"
        >
          <div class="i-carbon-trash-can text-lg" />
        </Button>
      </div>
    </Show>
  );
}
