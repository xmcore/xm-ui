import { describe, expect, it } from 'vitest'
import { cleanLrc, extractDurationFromLrc, parseLrc } from './lrc'

describe('lrc utils', () => {
  it('cleans escaped newlines and HTML entities', () => {
    const raw = '[00:01.00]Rock &amp; Roll\\n\\n[00:05.50]Line 2  \r\n'
    expect(cleanLrc(raw)).toBe('[00:01.00]Rock & Roll\n[00:05.50]Line 2')
  })

  it('parses multi-tag lines with offset sorted by time', () => {
    const lrc = [
      '[offset:500]',
      '[00:10.00][00:02.00]Chorus',
      '[00:05.25]Verse',
    ].join('\n')

    expect(parseLrc(lrc)).toEqual([
      { time: 2.5, text: 'Chorus' },
      { time: 5.75, text: 'Verse' },
      { time: 10.5, text: 'Chorus' },
    ])
  })

  it('extracts duration from last lyric timestamp', () => {
    const lrc = '[00:10.00]Intro\n[03:45.12]Outro'
    expect(extractDurationFromLrc(lrc)).toBe(226)
    expect(extractDurationFromLrc('plain text without timestamps')).toBe(0)
  })
})
