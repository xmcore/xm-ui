import type { ParticleConfig, ParticleItem } from './particleTypes'

export function buildFallbackParticles(w: number, h: number, config: ParticleConfig): ParticleItem[] {
  const particles: ParticleItem[] = []
  const count = config.particleCount || 24000
  const step = Math.max(2, Math.floor(Math.sqrt((w * h) / count)))
  for (let y = 0; y < h; y += step) {
    for (let x = 0; x < w; x += step) {
      const ratioX = x / w, ratioY = y / h
      particles.push({
        x, y, originX: x, originY: y, vx: 0, vy: 0,
        r: Math.floor(56 + ratioX * 40),
        g: Math.floor(180 + ratioY * 45),
        b: Math.floor(240 - ratioX * 20),
        a: 0.95, size: config.particleSize, angle: Math.random() * Math.PI * 2,
      })
    }
  }
  return particles
}

export function sampleImageParticles(img: HTMLImageElement, w: number, h: number, config: ParticleConfig): ParticleItem[] {
  const tempCanvas = document.createElement('canvas')
  tempCanvas.width = w; tempCanvas.height = h
  const tempCtx = tempCanvas.getContext('2d', { willReadFrequently: true })
  if (!tempCtx) return []
  const imgW = img.naturalWidth || w, imgH = img.naturalHeight || h
  const scale = Math.max(w / imgW, h / imgH)
  const drawW = imgW * scale, drawH = imgH * scale
  tempCtx.drawImage(img, (w - drawW) / 2, (h - drawH) / 2, drawW, drawH)
  const imgData = tempCtx.getImageData(0, 0, w, h).data
  const particles: ParticleItem[] = []
  const step = Math.max(2, Math.min(5, Math.floor(Math.sqrt((w * h) / (config.particleCount || 40000)))))
  for (let y = 0; y < h; y += step) {
    for (let x = 0; x < w; x += step) {
      const idx = (y * w + x) * 4, a = imgData[idx + 3] / 255
      if (a > 0.08) {
        particles.push({
          x, y, originX: x, originY: y, vx: 0, vy: 0,
          r: Math.min(255, Math.floor((Math.pow(imgData[idx] / 255, 0.86) * 1.12 + 0.02) * 255)),
          g: Math.min(255, Math.floor((Math.pow(imgData[idx + 1] / 255, 0.86) * 1.12 + 0.02) * 255)),
          b: Math.min(255, Math.floor((Math.pow(imgData[idx + 2] / 255, 0.86) * 1.12 + 0.02) * 255)),
          a: Math.min(1.0, a * 1.1), size: config.particleSize, angle: Math.random() * Math.PI * 2,
        })
      }
    }
  }
  return particles
}
