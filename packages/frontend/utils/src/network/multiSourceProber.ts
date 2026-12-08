/**
 * 并发多源健康探测与延迟优选引擎
 *
 * 对一组候选源并发发起轻量探测请求，按延迟排序返回结果。
 * 适用场景：
 * - xm-cinehub：对多路 CMS 采集站探测可用性与延迟，选出最快线路
 * - xm-music：对多音源 CDN 并发探测，选出秒开源
 * - 任何需要从 N 个候选源中快速选出最优的场景
 *
 * ⚠️ 本模块含网络副作用（fetch），不属于纯函数。
 */

import { getTauriCapableFetch, isTauriLikeRuntime } from '../tauri-fetch'

// ═══════════════════════════════════════
// 公共类型定义
// ═══════════════════════════════════════

/** 候选探测源 */
export interface ProbeCandidate {
  /** 源唯一标识 */
  id: string
  /** 探测目标 URL */
  url: string
  /** 可选显示名称 */
  label?: string
  /** 请求方法，默认 HEAD（最轻量） */
  method?: 'HEAD' | 'GET'
  /** 自定义请求头（如 Referer、User-Agent） */
  headers?: Record<string, string>
  /**
   * 自定义响应验证函数。
   * 返回 true 表示该源可用。默认仅检查 HTTP 2xx。
   * 可用于检查响应体是否包含有效数据。
   */
  validateResponse?: (res: Response) => boolean | Promise<boolean>
}

/** 单个候选源的探测结果 */
export interface ProbeResult<T extends ProbeCandidate> {
  /** 原始候选源对象 */
  item: T
  /** 探测往返延迟（毫秒） */
  latencyMs: number
  /** 是否可用（HTTP 正常 + 验证通过） */
  ok: boolean
  /** HTTP 状态码（超时/网络错误为 0） */
  status: number
  /** 错误信息（仅当 ok=false） */
  error?: string
}

/** 探测配置选项 */
export interface ProbeOptions {
  /** 单个请求超时毫秒数，默认 5000 */
  timeoutMs?: number
  /** 最大并发数，默认 6（对齐浏览器同域限制） */
  concurrency?: number
  /** 排序方式：按延迟或按状态码，默认 'latency' */
  sortBy?: 'latency' | 'status'
  /** 外部取消信号 */
  signal?: AbortSignal
  /** 单个源探测完成时的流式回调（谁先完成谁先触发，不等待全部结束） */
  onEachResult?: (result: ProbeResult<T>) => void
}

// ═══════════════════════════════════════
// 内部工具
// ═══════════════════════════════════════

/** 分批并发调度器（替代 p-limit，零外部依赖） */
async function runWithConcurrency<T, R>(
  items: T[],
  limit: number,
  task: (item: T) => Promise<R>,
): Promise<R[]> {
  const results: R[] = new Array(items.length)
  let cursor = 0

  const worker = async () => {
    while (cursor < items.length) {
      const idx = cursor++
      results[idx] = await task(items[idx])
    }
  }

  const workers = Array.from(
    { length: Math.min(limit, items.length) },
    () => worker(),
  )
  await Promise.allSettled(workers)
  return results
}

/** 获取适配当前运行时的 fetch 函数 */
async function getAdaptiveFetch(): Promise<typeof fetch> {
  if (isTauriLikeRuntime()) {
    try {
      return await getTauriCapableFetch()
    } catch {
      // Tauri fetch 获取失败，降级到原生 fetch
    }
  }
  return fetch
}

// ═══════════════════════════════════════
// 核心探测引擎
// ═══════════════════════════════════════

/**
 * 并发探测多个候选源的可用性与延迟，按延迟升序返回结果。
 *
 * @example
 * ```ts
 * import { probeFastestSources } from '@xmcore/utils'
 *
 * const results = await probeFastestSources([
 *   { id: 'cdn-a', url: 'https://cdn-a.example.com/health' },
 *   { id: 'cdn-b', url: 'https://cdn-b.example.com/health' },
 *   { id: 'cdn-c', url: 'https://cdn-c.example.com/health', method: 'GET',
 *     validateResponse: (res) => res.headers.get('content-type')?.includes('json') ?? false },
 * ], { timeoutMs: 3000, concurrency: 4 })
 *
 * const fastest = results.find(r => r.ok)
 * if (fastest) console.log(`最快源: ${fastest.item.id}, 延迟: ${fastest.latencyMs}ms`)
 * ```
 *
 * @param candidates - 候选源列表
 * @param options - 探测配置
 * @returns 按延迟升序排列的探测结果数组（ok=true 的在前）
 */
export async function probeFastestSources<T extends ProbeCandidate>(
  candidates: T[],
  options?: ProbeOptions,
): Promise<ProbeResult<T>[]> {
  if (!candidates.length) return []

  const {
    timeoutMs = 5000,
    concurrency = 6,
    sortBy = 'latency',
    signal: externalSignal,
    onEachResult,
  } = options ?? {}

  // 预获取 fetch 函数（避免在每个 probe 中重复获取）
  const fetchFn = await getAdaptiveFetch()

  const probeSingle = async (candidate: T): Promise<ProbeResult<T>> => {
    // 合并外部信号与单请求超时
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs)

    // 监听外部取消信号
    const onExternalAbort = () => controller.abort()
    externalSignal?.addEventListener('abort', onExternalAbort, { once: true })

    const start = performance.now()

    try {
      if (externalSignal?.aborted) {
        return {
          item: candidate,
          latencyMs: 0,
          ok: false,
          status: 0,
          error: '已被外部取消',
        }
      }

      const res = await fetchFn(candidate.url, {
        method: candidate.method ?? 'HEAD',
        headers: candidate.headers,
        signal: controller.signal,
        // 不跟随重定向，减少探测延迟
        redirect: 'manual',
      })

      const elapsed = Math.round(performance.now() - start)

      // 默认验证：HTTP 2xx 或 3xx（重定向说明服务在线）
      let isValid = res.status >= 200 && res.status < 400

      // 自定义验证（若提供）
      if (isValid && candidate.validateResponse) {
        try {
          isValid = await candidate.validateResponse(res)
        } catch {
          isValid = false
        }
      }

      const result: ProbeResult<T> = {
        item: candidate,
        latencyMs: elapsed,
        ok: isValid,
        status: res.status,
      }
      onEachResult?.(result)
      return result
    } catch (err: any) {
      const elapsed = Math.round(performance.now() - start)
      const isTimeout = err?.name === 'AbortError'
      const result: ProbeResult<T> = {
        item: candidate,
        latencyMs: elapsed,
        ok: false,
        status: 0,
        error: isTimeout ? `超时 (${timeoutMs}ms)` : String(err?.message || err),
      }
      onEachResult?.(result)
      return result
    } finally {
      clearTimeout(timeoutId)
      externalSignal?.removeEventListener('abort', onExternalAbort)
    }
  }

  // 分批并发执行
  const results = await runWithConcurrency(candidates, concurrency, probeSingle)

  // 排序：ok=true 优先，其次按指定维度升序
  results.sort((a, b) => {
    // ok 的排在前面
    if (a.ok !== b.ok) return a.ok ? -1 : 1

    if (sortBy === 'status') {
      // 按状态码升序（2xx < 3xx < 4xx）
      if (a.status !== b.status) return a.status - b.status
    }
    // 按延迟升序
    return a.latencyMs - b.latencyMs
  })

  return results
}
