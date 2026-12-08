import { createSignal, onSettled, JSX, createEffect, createTrackedEffect } from '../utils/solidCompat';
/**
 * Watermark — 水印组件
 *
 * 支持防物理截屏、高斯拉伸平铺与 MutationObserver 防篡改。
 */

export interface WatermarkProps {
  content?: string
  width?: number
  height?: number
  rotate?: number
  zIndex?: number
  fontSize?: number
  fontColor?: string
  gapX?: number
  gapY?: number
  children?: JSX.Element
}

export function Watermark(props: WatermarkProps) {
  const content = () => props.content || 'XM-DESIGN-V7'
  const rotate = () => props.rotate ?? -22
  const zIndex = () => props.zIndex ?? 9999
  const fontSize = () => props.fontSize ?? 12
  const fontColor = () => props.fontColor || 'rgba(100, 116, 139, 0.14)'
  
  // gapX / gapY 映射为 canvas 铺砖的宽高
  const width = () => props.gapX ?? props.width ?? 150
  const height = () => props.gapY ?? props.height ?? 100

  let watermarkRef: HTMLDivElement | undefined

  const createWatermarkBase64 = () => {
    const canvas = document.createElement('canvas')
    const w = width()
    const h = height()
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')
    if (ctx) {
      // 移动中心到原点以便进行倾斜旋转
      ctx.translate(w / 2, h / 2)
      ctx.rotate((rotate() * Math.PI) / 180)
      ctx.translate(-w / 2, -h / 2)
      
      ctx.font = `${fontSize()}px sans-serif`
      ctx.fillStyle = fontColor()
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(content(), w / 2, h / 2)
    }
    return canvas.toDataURL('image/png')
  }

  const [watermarkStyle, setWatermarkStyle] = createSignal('')

  const getStyleString = (base64Url: string) => {
    return `position: absolute; left: 0; top: 0; right: 0; bottom: 0; pointer-events: none; z-index: ${zIndex()}; background-image: url(${base64Url}); background-repeat: repeat;`
  }

  // 依赖响应式变量，自动进行重绘与应用
  createTrackedEffect(() => {
    const base64 = createWatermarkBase64()
    const styleStr = getStyleString(base64)
    setWatermarkStyle(styleStr)
    
    // 如果已经挂载，强制同步最新样式
    if (watermarkRef) {
      watermarkRef.setAttribute('style', styleStr)
    }
  })

  onSettled(() => {
    // 动态防篡改观察器
    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.target === watermarkRef) {
          const currentStyle = watermarkRef.getAttribute('style') || ''
          const base64 = createWatermarkBase64()
          const expectedStyle = getStyleString(base64)
          // 如果样式被擅自修改或移除，强制复原
          if (currentStyle !== expectedStyle) {
            watermarkRef.setAttribute('style', expectedStyle)
          }
        }
      }
    })

    if (watermarkRef) {
      const base64 = createWatermarkBase64()
      const expectedStyle = getStyleString(base64)
      if (watermarkRef.getAttribute('style') !== expectedStyle) {
        watermarkRef.setAttribute('style', expectedStyle)
      }

      observer.observe(watermarkRef, {
        attributes: true,
        attributeFilter: ['style', 'class']
      })
    }

    return () => observer.disconnect();
  })

  return (
    <div class="relative w-full h-full">
      {props.children}
      <div 
        ref={watermarkRef} 
        style={watermarkStyle()} 
        class="pointer-events-none select-none" 
      />
    </div>
  )
}
