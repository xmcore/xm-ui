/**
 * HLS 播放诊断采集器（纯逻辑，不依赖 hls.js / DOM，便于单测）
 * 用途：在真实网络下量化「下载速度 vs 码率 / 首字节耗时 / 卡顿 / 跳播等待」，定位卡顿根因
 */

export interface HlsFragSample {
  /** 分片字节数 */
  bytes: number;
  /** 分片媒体时长（秒） */
  mediaSec: number;
  /** 首字节耗时（毫秒） */
  ttfbMs: number;
  /** 整片下载耗时（毫秒） */
  loadMs: number;
}

export interface HlsDiagnosticsSummary {
  /** 网络加载的分片数（不含本地缓存命中） */
  networkFrags: number;
  /** 本地缓存命中的分片数 */
  cachedFrags: number;
  /** 平均码率 Mbps */
  bitrateMbps: number;
  /** 单片下载速度中位数 Mbps */
  throughputMbpsP50: number;
  /** 下载速度 / 播放速度 中位数；低于 1 表示下载追不上播放，必然周期性卡顿 */
  speedRatioP50: number;
  /** 下载速度 / 播放速度 最差 10% 分位 */
  speedRatioP10: number;
  ttfbMsP50: number;
  ttfbMsP90: number;
  /** 播放中途缓冲耗尽次数 */
  stalls: number;
  /** 致命错误次数 */
  fatalErrors: number;
  seeks: number;
  /** 跳播后恢复出画耗时 */
  seekMsP50: number;
  seekMsMax: number;
}

/** 低于该下载耗时视为本地缓存命中（缓存桥返回的耗时为 0） */
const CACHE_HIT_MAX_MS = 1;

function percentile(values: number[], p: number): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.round((p / 100) * (sorted.length - 1))));
  return sorted[idx];
}

const round2 = (n: number) => Math.round(n * 100) / 100;

export function createHlsDiagnostics(now: () => number = () => performance.now()) {
  const throughputs: number[] = [];
  const ratios: number[] = [];
  const ttfbs: number[] = [];
  const seekDurations: number[] = [];
  let bytesTotal = 0;
  let mediaSecTotal = 0;
  let cachedFrags = 0;
  let stalls = 0;
  let fatalErrors = 0;
  let seekStartedAt = -1;

  return {
    recordFrag(sample: HlsFragSample) {
      if (!(sample.bytes > 0) || !(sample.mediaSec > 0)) return;
      if (sample.loadMs < CACHE_HIT_MAX_MS) {
        cachedFrags += 1;
        return;
      }
      const throughput = (sample.bytes * 8) / (sample.loadMs / 1000) / 1e6;
      throughputs.push(throughput);
      ratios.push(sample.mediaSec / (sample.loadMs / 1000));
      ttfbs.push(Math.max(0, sample.ttfbMs));
      bytesTotal += sample.bytes;
      mediaSecTotal += sample.mediaSec;
    },
    recordStall() {
      stalls += 1;
    },
    recordFatal() {
      fatalErrors += 1;
    },
    seekStart() {
      seekStartedAt = now();
    },
    seekEnd() {
      if (seekStartedAt < 0) return;
      seekDurations.push(now() - seekStartedAt);
      seekStartedAt = -1;
    },
    summary(): HlsDiagnosticsSummary {
      return {
        networkFrags: throughputs.length,
        cachedFrags,
        bitrateMbps: mediaSecTotal > 0 ? round2((bytesTotal * 8) / mediaSecTotal / 1e6) : 0,
        throughputMbpsP50: round2(percentile(throughputs, 50)),
        speedRatioP50: round2(percentile(ratios, 50)),
        speedRatioP10: round2(percentile(ratios, 10)),
        ttfbMsP50: Math.round(percentile(ttfbs, 50)),
        ttfbMsP90: Math.round(percentile(ttfbs, 90)),
        stalls,
        fatalErrors,
        seeks: seekDurations.length,
        seekMsP50: Math.round(percentile(seekDurations, 50)),
        seekMsMax: Math.round(percentile(seekDurations, 100)),
      };
    },
  };
}

export type HlsDiagnostics = ReturnType<typeof createHlsDiagnostics>;
