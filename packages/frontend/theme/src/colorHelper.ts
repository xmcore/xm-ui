const productsRegistry: Record<string, { color?: string }> = {}

export function hexToHsl(hex: string) {
  hex = hex.replace(/^#/, '')
  if (hex.length === 3) {
    hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2]
  }
  const r = parseInt(hex.substring(0, 2), 16) / 255
  const g = parseInt(hex.substring(2, 4), 16) / 255
  const b = parseInt(hex.substring(4, 6), 16) / 255

  const max = Math.max(r, g, b), min = Math.min(r, g, b)
  let h = 0, s = 0
  const l = (max + min) / 2

  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break
      case g: h = (b - r) / d + 2; break
      case b: h = (r - g) / d + 4; break
    }
    h /= 6
  }
  return { h, s, l }
}

export function hslToHex(h: number, s: number, l: number) {
  let r, g, b
  if (s === 0) {
    r = g = b = l
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1
      if (t > 1) t -= 1
      if (t < 1/6) return p + (q - p) * 6 * t
      if (t < 1/2) return q
      if (t < 2/3) return p + (q - p) * (2/3 - t) * 6
      return p
    }
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s
    const p = 2 * l - q
    r = hue2rgb(p, q, h + 1/3)
    g = hue2rgb(p, q, h)
    b = hue2rgb(p, q, h - 1/3)
  }
  const toHex = (x: number) => {
    const hex = Math.round(x * 255).toString(16)
    return hex.padStart(2, '0')
  }
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`
}

let lastInjectedColor = ''

export function applyBrandColorCss(color: string) {
  if (typeof window === 'undefined' || !color) return
  const clean = color.trim().toLowerCase()
  if (clean === lastInjectedColor) return
  lastInjectedColor = clean

  const style = document.documentElement.style
  style.setProperty('--brand', color)
  style.setProperty('--c-brand', color)
  style.setProperty('--product-brand', color)
  style.setProperty('--brand-primary', color)
  style.setProperty('--brand-muted', color)
  style.setProperty('--product-brand-muted', color)

  const hexToRgb = (hex: string) => {
    const shorthandRegex = /^#?([a-f\d])([a-f\d])([a-f\d])$/i
    const fullHex = hex.replace(shorthandRegex, (_, r, g, b) => r + r + g + g + b + b)
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(fullHex)
    return result ? `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}` : '47, 126, 246'
  }

  const rgb = hexToRgb(color)
  style.setProperty('--brand-rgb', rgb)
  style.setProperty('--brand-glow', `rgba(${rgb}, 0.15)`)
  style.setProperty('--brand-soft', `rgba(${rgb}, 0.1)`)
  style.setProperty('--brand-5', `rgba(${rgb}, 0.05)`)
  style.setProperty('--brand-10', `rgba(${rgb}, 0.1)`)
  style.setProperty('--brand-20', `rgba(${rgb}, 0.2)`)
  style.setProperty('--brand-30', `rgba(${rgb}, 0.3)`)
  style.setProperty('--xm-brand-glow', `rgba(${rgb}, 0.15)`)
  style.setProperty('--product-brand-glow', `rgba(${rgb}, 0.15)`)

  // Dynamically calculate and set light and deep brand primary colors
  try {
    const { h, s, l } = hexToHsl(color)
    const lightColor = hslToHex(h, s, Math.min(0.9, l + 0.12))
    const deepColor = hslToHex(h, s, Math.max(0.1, l - 0.12))
    document.documentElement.style.setProperty('--brand-primary-light', lightColor)
    document.documentElement.style.setProperty('--brand-primary-deep', deepColor)
    
    // Calculate and set contrast text colors based on relative luminance (WCAG 2.0)
    const cleanHex = color.replace(/^#/, '')
    const fullHex = cleanHex.length === 3 
      ? cleanHex[0] + cleanHex[0] + cleanHex[1] + cleanHex[1] + cleanHex[2] + cleanHex[2]
      : cleanHex
    const rc = parseInt(fullHex.substring(0, 2), 16)
    const gc = parseInt(fullHex.substring(2, 4), 16)
    const bc = parseInt(fullHex.substring(4, 6), 16)
    const luminance = (0.299 * rc + 0.587 * gc + 0.114 * bc) / 255
    const onPrimary = luminance > 0.6 ? '#121212' : '#ffffff'
    const onPrimaryRgb = onPrimary === '#ffffff' ? '255, 255, 255' : '18, 18, 18'
    
    document.documentElement.style.setProperty('--brand-on-primary', onPrimary)
    document.documentElement.style.setProperty('--brand-on-primary-rgb', onPrimaryRgb)
  } catch (err) {
    console.debug('Failed to set brand-primary-light/deep/on-primary:', err)
  }
}

export function getRegistryColor(productKey: string): string | undefined {
  const registry = productsRegistry as any;
  return registry[productKey]?.color;
}
