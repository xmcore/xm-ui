/**
 * 纯 JS 零依赖高性能音频内嵌封面元数据解析器
 */

export function parseID3v2Cover(buffer: ArrayBuffer): Blob | null {
  const view = new DataView(buffer)
  if (buffer.byteLength < 10) return null

  // 校验 "ID3" 标志
  if (view.getUint8(0) !== 0x49 || view.getUint8(1) !== 0x44 || view.getUint8(2) !== 0x33) {
    return null
  }

  const version = view.getUint8(3)
  // 获取整个 ID3 标签大小 (4 bytes, 7 bits each synchsafe integer)
  const byte4 = view.getUint8(6)
  const byte3 = view.getUint8(7)
  const byte2 = view.getUint8(8)
  const byte1 = view.getUint8(9)
  const tagSize = (byte4 << 21) | (byte3 << 14) | (byte2 << 7) | byte1
  const totalLength = Math.min(tagSize + 10, buffer.byteLength)

  let offset = 10
  while (offset < totalLength - 10) {
    // 读取 Frame ID (4 bytes)
    const frameIdBytes = [
      view.getUint8(offset),
      view.getUint8(offset + 1),
      view.getUint8(offset + 2),
      view.getUint8(offset + 3)
    ]
    const frameId = String.fromCharCode(...frameIdBytes)

    // 读取 Frame Size
    let frameSize = 0
    if (version === 4) {
      // ID3v2.4 Frame Size is synchsafe
      const fs4 = view.getUint8(offset + 4)
      const fs3 = view.getUint8(offset + 5)
      const fs2 = view.getUint8(offset + 6)
      const fs1 = view.getUint8(offset + 7)
      frameSize = (fs4 << 21) | (fs3 << 14) | (fs2 << 7) | fs1
    } else {
      frameSize = view.getUint32(offset + 4)
    }

    if (frameSize <= 0 || offset + 10 + frameSize > totalLength) {
      break
    }

    if (frameId === 'APIC') {
      const frameStart = offset + 10
      let frameOffset = frameStart
      const encoding = view.getUint8(frameOffset)
      frameOffset += 1

      // 读取 MIME Type (以 0x00 结尾的 ASCII)
      let mimeType = ''
      while (frameOffset < frameStart + frameSize) {
        const charCode = view.getUint8(frameOffset)
        frameOffset += 1
        if (charCode === 0) break
        mimeType += String.fromCharCode(charCode)
      }

      const pictureType = view.getUint8(frameOffset)
      frameOffset += 1

      // 跨过 Description (以 0x00 结尾)
      if (encoding === 1 || encoding === 2) {
        // UTF-16 编码以两个 0x00 结尾
        while (frameOffset < frameStart + frameSize - 1) {
          const c1 = view.getUint8(frameOffset)
          const c2 = view.getUint8(frameOffset + 1)
          frameOffset += 2
          if (c1 === 0 && c2 === 0) break
        }
      } else {
        while (frameOffset < frameStart + frameSize) {
          const charCode = view.getUint8(frameOffset)
          frameOffset += 1
          if (charCode === 0) break
        }
      }

      // 切出图像的原始二进制字节
      const pictureData = buffer.slice(frameOffset, frameStart + frameSize)
      return new Blob([pictureData], { type: mimeType || 'image/jpeg' })
    }

    offset += 10 + frameSize
  }

  return null
}

export function parseMP4Cover(buffer: ArrayBuffer): Blob | null {
  const view = new DataView(buffer)
  const len = buffer.byteLength

  function findAtom(targetType: string, start: number, end: number): { start: number; size: number } | null {
    let curr = start
    while (curr < end - 8) {
      const size = view.getUint32(curr)
      const typeBytes = [
        view.getUint8(curr + 4),
        view.getUint8(curr + 5),
        view.getUint8(curr + 6),
        view.getUint8(curr + 7)
      ]
      const type = String.fromCharCode(...typeBytes)
      if (size <= 0) break
      if (type === targetType) {
        return { start: curr, size }
      }
      curr += size
    }
    return null
  }

  // moov -> udta -> meta -> ilst -> covr -> data
  const moov = findAtom('moov', 0, len)
  if (!moov) return null

  const udta = findAtom('udta', moov.start + 8, moov.start + moov.size)
  if (!udta) return null

  const meta = findAtom('meta', udta.start + 8, udta.start + udta.size)
  if (!meta) return null

  const ilst = findAtom('ilst', meta.start + 12, meta.start + meta.size)
  if (!ilst) return null

  const covr = findAtom('covr', ilst.start + 8, ilst.start + ilst.size)
  if (!covr) return null

  const data = findAtom('data', covr.start + 8, covr.start + covr.size)
  if (!data) return null

  if (data.size <= 16) return null
  const pictureData = buffer.slice(data.start + 16, data.start + data.size)

  const magic = new Uint8Array(pictureData, 0, 4)
  let mimeType = 'image/jpeg'
  if (magic[0] === 0x89 && magic[1] === 0x50 && magic[2] === 0x4E && magic[3] === 0x47) {
    mimeType = 'image/png'
  }

  return new Blob([pictureData], { type: mimeType })
}
