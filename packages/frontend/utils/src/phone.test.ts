import { describe, expect, it } from 'vitest'
import { normalizeCnMobileInput } from './phone'

describe('normalizeCnMobileInput', () => {
  it('剥掉 +86 / 0086 与分隔符', () => {
    expect(normalizeCnMobileInput('+8615288102051')).toBe('15288102051')
    expect(normalizeCnMobileInput('+86 152-8810-2051')).toBe('15288102051')
    expect(normalizeCnMobileInput('0086 15288102051')).toBe('15288102051')
    expect(normalizeCnMobileInput('(+86)152 8810 2051')).toBe('15288102051')
  })

  it('丢掉中文、符号，并兼容全角数字', () => {
    expect(normalizeCnMobileInput('手机号：15288102051，请联系')).toBe('15288102051')
    expect(normalizeCnMobileInput('＋８６１５２８８１０２０５１')).toBe('15288102051')
  })

  it('纯 11 位与未输完的号码保持原样', () => {
    expect(normalizeCnMobileInput('15288102051')).toBe('15288102051')
    expect(normalizeCnMobileInput('13800138000')).toBe('13800138000')
    expect(normalizeCnMobileInput('15288')).toBe('15288')
    expect(normalizeCnMobileInput('+86')).toBe('')
  })

  it('从更长数字串里取出第一个大陆手机号', () => {
    expect(normalizeCnMobileInput('订单123 +86 15288102051')).toBe('15288102051')
    expect(normalizeCnMobileInput('8615288102051999')).toBe('15288102051')
  })
})
