/**
 * 从杂乱文本中整理中国大陆手机号，供登录/绑定等输入框边输边规整。
 * 保留键入过程中的未完成数字；粘贴带区号、空格、中文或符号时取出 11 位手机号。
 */

const FULLWIDTH_DIGIT = /[０-９]/g

function toHalfWidthDigits(raw: string): string {
  return raw.replace(FULLWIDTH_DIGIT, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xfee0))
}

function stripCallingCode(digits: string, hintedIntl: boolean): string {
  let next = digits
  if (next.startsWith('0086') && (hintedIntl || next.length > 13 || /^00861[3-9]/.test(next))) {
    next = next.slice(4)
  }
  if (next.startsWith('86') && (hintedIntl || /^861[3-9]/.test(next) || (next.length > 11 && /^861/.test(next)))) {
    next = next.slice(2)
  }
  return next
}

/** 整理中国大陆手机号输入。例：`+86 152-8810-2051`、`手机：15288102051` → `15288102051` */
export function normalizeCnMobileInput(raw: string): string {
  if (!raw) return ''
  const half = toHalfWidthDigits(raw)
  const hintedIntl = /[+＋]/.test(half) || /00\s*86/.test(half)
  let digits = half.replace(/\D/g, '')
  if (!digits) return ''
  digits = stripCallingCode(digits, hintedIntl)
  const found = digits.match(/1[3-9]\d{9}/)
  const noisy = hintedIntl || digits.length > 11 || /[^\d]/.test(half)
  if (found && noisy) return found[0]
  return digits.slice(0, 11)
}
