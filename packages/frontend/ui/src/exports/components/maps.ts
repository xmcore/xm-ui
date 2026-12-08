// ═══ 天工地图与空间地理标记零件 ═══
import { lazy } from '../../utils/solidCompat'

export const TiangongMap = /* @__PURE__ */ lazy(() => import('../../components/TiangongMap').then((m) => ({ default: m.TiangongMap })))
export const JiuzhouMap = TiangongMap
export const TiangongMarker = /* @__PURE__ */ lazy(() => import('../../components/TiangongMap').then((m) => ({ default: m.TiangongMarker })))
export const JiuzhouMarker = TiangongMarker
export const TiangongGeocoder = /* @__PURE__ */ lazy(() => import('../../components/TiangongMap').then((m) => ({ default: m.TiangongGeocoder })))
export type { TiangongMapProps, TiangongMarkerProps, TiangongGeocoderProps } from '../../components/TiangongMap'

export const TiangongHeatMap = /* @__PURE__ */ lazy(() => import('../../components/TiangongHeatMap').then((m) => ({ default: m.TiangongHeatMap })))
export type { TiangongHeatMapProps } from '../../components/TiangongHeatMap'

export const TiangongTrackReplay = /* @__PURE__ */ lazy(() => import('../../components/TiangongTrackReplay').then((m) => ({ default: m.TiangongTrackReplay })))
export type { TiangongTrackReplayProps } from '../../components/TiangongTrackReplay'

export const TiangongClusterMarker = /* @__PURE__ */ lazy(() => import('../../components/TiangongClusterMarker').then((m) => ({ default: m.TiangongClusterMarker })))
export type { TiangongClusterMarkerProps } from '../../components/TiangongClusterMarker'

export const TiangongDraw = /* @__PURE__ */ lazy(() => import('../../components/TiangongDraw').then((m) => ({ default: m.TiangongDraw })))
export type { TiangongDrawProps, DrawnFeature, DrawMode } from '../../components/TiangongDraw'

