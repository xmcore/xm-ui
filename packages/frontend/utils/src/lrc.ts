/**
 * @xmcore/utils — LRC 歌词清洗、解析与时长反推工具（纯函数，全端通用）
 */

export interface LyricLine {
  time: number
  text: string
}

const TIME_TAG_REGEX = /\[(\d{2,3}):(\d{2})(?:\.(\d{1,3}))?\]/g
const OFFSET_TAG_REGEX = /\[offset:\s*(-?\d+)\s*\]/i

const HTML_ENTITIES: Record<string, string> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&apos;': "'",
  '&nbsp;': ' ',
}

/**
 * 清洗原始 LRC 歌词文本：
 * - 还原常见 HTML 转义字符及 `\\n` 字面换行
 * - 去除不可见控制字符
 * - 统一换行符为 `\n` 并裁剪首尾空白
 */
export function cleanLrc(raw: string | null | undefined): string {
  if (!raw || typeof raw !== 'string') return ''
  let text = raw
    .replace(/\\r\\n/g, '\n')
    .replace(/\\n/g, '\n')
    .replace(/\r\n?/g, '\n')

  text = text.replace(
    /&(?:amp|lt|gt|quot|#39|apos|nbsp);/gi,
    (m) => HTML_ENTITIES[m.toLowerCase()] ?? m,
  )

  return text
    .split('\n')
    .map((line) => stripControlChars(line).trim())
    .filter((line) => line.length > 0)
    .join('\n')
}

function stripControlChars(input: string): string {
  let out = ''
  for (let i = 0; i < input.length; i++) {
    const c = input.charCodeAt(i)
    if (c <= 0x08 || c === 0x0b || c === 0x0c || (c >= 0x0e && c <= 0x1f) || c === 0x7f) continue
    out += input[i]
  }
  return out
}

/**
 * 解析 LRC 格式文本为按时间升序排列的歌词行数组。
 * 兼容 `[offset:xxx]` 全局偏移量与单行多重时间标签格式。
 */
export function parseLrc(lrc: string): LyricLine[] {
  const cleaned = cleanLrc(lrc)
  if (!cleaned) return []

  const lines = cleaned.split('\n')
  const result: LyricLine[] = []

  let offset = 0
  for (const line of lines) {
    const offsetMatch = line.match(OFFSET_TAG_REGEX)
    if (offsetMatch) {
      offset = parseInt(offsetMatch[1], 10) || 0
      break
    }
  }

  for (const line of lines) {
    TIME_TAG_REGEX.lastIndex = 0
    const matches = [...line.matchAll(TIME_TAG_REGEX)]
    if (matches.length === 0) continue

    const text = line.replace(TIME_TAG_REGEX, '').trim()
    for (const m of matches) {
      const min = parseInt(m[1], 10)
      const sec = parseInt(m[2], 10)
      const msStr = m[3] || '00'
      const ms = parseInt(msStr.padEnd(3, '0').slice(0, 3), 10)
      const time = min * 60 + sec + ms / 1000 + offset / 1000
      result.push({ time, text })
    }
  }

  return result.sort((a, b) => a.time - b.time)
}

/**
 * 从 LRC 歌词中反推歌曲总时长（秒），用于上游接口缺失 duration 字段时的兜底估算。
 * 若无有效时间标签则返回 0。
 */
export function extractDurationFromLrc(lrc: string | null | undefined): number {
  if (!lrc) return 0
  const parsed = parseLrc(lrc)
  if (parsed.length === 0) return 0
  const lastTime = parsed[parsed.length - 1].time
  return lastTime > 0 ? Math.ceil(lastTime) : 0
}
