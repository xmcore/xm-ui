import { QrSegment, appendBits, getBit, type bit, type byte, type int } from './qrsegment';
import { ECC_CODEWORDS_PER_BLOCK, NUM_ERROR_CORRECTION_BLOCKS, getNumRawDataModules, getNumDataCodewords, reedSolomonComputeDivisor, reedSolomonComputeRemainder } from './eccTables';
import { applyMaskToMatrix, computePenaltyScore } from './maskAndPenalty';
export class QrCodeEngine {
  public static encodeText(text: string, ecl: QrCodeEngine.Ecc): QrCodeEngine {
    const segs: Array<QrSegment> = QrSegment.makeSegments(text)
    return QrCodeEngine.encodeSegments(segs, ecl)
  }

  public static encodeSegments(
    segs: Readonly<Array<QrSegment>>,
    ecl: QrCodeEngine.Ecc,
    minVersion: int = 1,
    maxVersion: int = 40,
    mask: int = -1,
    boostEcl: boolean = true
  ): QrCodeEngine {
    let version: int
    let dataUsedBits: int = 0
    for (version = minVersion; ; version++) {
      const dataCapacityBits: int = getNumDataCodewords(version, ecl.ordinal) * 8
      const usedBits: number = QrSegment.getTotalBits(segs, version)
      if (usedBits <= dataCapacityBits) {
        dataUsedBits = usedBits
        break
      }
      if (version >= maxVersion) throw new RangeError('Data too long')
    }

    for (const newEcl of [QrCodeEngine.Ecc.MEDIUM, QrCodeEngine.Ecc.QUARTILE, QrCodeEngine.Ecc.HIGH]) {
      if (boostEcl && dataUsedBits <= getNumDataCodewords(version, newEcl.ordinal) * 8) ecl = newEcl
    }

    const bb: Array<bit> = []
    for (const seg of segs) {
      appendBits(seg.mode.modeBits, 4, bb)
      appendBits(seg.numChars, seg.mode.numCharCountBits(version), bb)
      for (const b of seg.getData()) bb.push(b)
    }

    const dataCapacityBits: int = getNumDataCodewords(version, ecl.ordinal) * 8
    appendBits(0, Math.min(4, dataCapacityBits - bb.length), bb)
    appendBits(0, (8 - (bb.length % 8)) % 8, bb)

    for (let padByte = 0xec; bb.length < dataCapacityBits; padByte ^= 0xec ^ 0x11) {
      appendBits(padByte, 8, bb)
    }

    const dataCodewords: Array<byte> = []
    while (dataCodewords.length * 8 < bb.length) dataCodewords.push(0)
    bb.forEach((b: bit, i: int) => (dataCodewords[i >>> 3] |= b << (7 - (i & 7))))

    return new QrCodeEngine(version, ecl, dataCodewords, mask)
  }

  public readonly size: int
  public readonly mask: int
  private readonly modules: Array<Array<boolean>> = []
  private readonly isFunction: Array<Array<boolean>> = []

  public constructor(
    public readonly version: int,
    public readonly errorCorrectionLevel: QrCodeEngine.Ecc,
    dataCodewords: Readonly<Array<byte>>,
    msk: int
  ) {
    this.size = version * 4 + 17
    const row: Array<boolean> = Array(this.size).fill(false)
    for (let i = 0; i < this.size; i++) {
      this.modules.push(row.slice())
      this.isFunction.push(row.slice())
    }

    this.drawFunctionPatterns()
    const allCodewords: Array<byte> = this.addEccAndInterleave(dataCodewords)
    this.drawCodewords(allCodewords)

    if (msk === -1) {
      let minPenalty: int = 1000000000
      for (let i = 0; i < 8; i++) {
        applyMaskToMatrix(this.modules, this.isFunction, this.size, i)
        this.drawFormatBits(i)
        const penalty: int = computePenaltyScore(this.modules, this.size)
        if (penalty < minPenalty) {
          msk = i
          minPenalty = penalty
        }
        applyMaskToMatrix(this.modules, this.isFunction, this.size, i)
      }
    }
    this.mask = msk
    applyMaskToMatrix(this.modules, this.isFunction, this.size, msk)
    this.drawFormatBits(msk)
    this.isFunction = []
  }

  public getModule(x: int, y: int): boolean {
    return 0 <= x && x < this.size && 0 <= y && y < this.size && this.modules[y][x]
  }

  private drawFunctionPatterns(): void {
    for (let i = 0; i < this.size; i++) {
      this.setFunctionModule(6, i, i % 2 === 0)
      this.setFunctionModule(i, 6, i % 2 === 0)
    }

    this.drawFinderPattern(3, 3)
    this.drawFinderPattern(this.size - 4, 3)
    this.drawFinderPattern(3, this.size - 4)

    const alignPatPos: Array<int> = this.getAlignmentPatternPositions()
    const numAlign: int = alignPatPos.length
    for (let i = 0; i < numAlign; i++) {
      for (let j = 0; j < numAlign; j++) {
        if (!(i === 0 && j === 0 || i === 0 && j === numAlign - 1 || i === numAlign - 1 && j === 0)) {
          this.drawAlignmentPattern(alignPatPos[i], alignPatPos[j])
        }
      }
    }

    this.drawFormatBits(0)
    this.drawVersion()
  }

  private drawFormatBits(mask: int): void {
    const data: int = (this.errorCorrectionLevel.formatBits << 3) | mask
    let rem: int = data
    for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537)
    const bits = ((data << 10) | rem) ^ 0x5412

    for (let i = 0; i <= 5; i++) this.setFunctionModule(8, i, getBit(bits, i))
    this.setFunctionModule(8, 7, getBit(bits, 6))
    this.setFunctionModule(8, 8, getBit(bits, 7))
    this.setFunctionModule(7, 8, getBit(bits, 8))
    for (let i = 9; i < 15; i++) this.setFunctionModule(14 - i, 8, getBit(bits, i))

    for (let i = 0; i < 8; i++) this.setFunctionModule(this.size - 1 - i, 8, getBit(bits, i))
    for (let i = 8; i < 15; i++) this.setFunctionModule(8, this.size - 15 + i, getBit(bits, i))
    this.setFunctionModule(8, this.size - 8, true)
  }

  private drawVersion(): void {
    if (this.version < 7) return
    let rem: int = this.version
    for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25)
    const bits: int = (this.version << 12) | rem

    for (let i = 0; i < 18; i++) {
      const color: boolean = getBit(bits, i)
      const a: int = this.size - 11 + (i % 3)
      const b: int = Math.floor(i / 3)
      this.setFunctionModule(a, b, color)
      this.setFunctionModule(b, a, color)
    }
  }

  private drawFinderPattern(x: int, y: int): void {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const dist: int = Math.max(Math.abs(dx), Math.abs(dy))
        const xx: int = x + dx
        const yy: int = y + dy
        if (0 <= xx && xx < this.size && 0 <= yy && yy < this.size) {
          this.setFunctionModule(xx, yy, dist !== 2 && dist !== 4)
        }
      }
    }
  }

  private drawAlignmentPattern(x: int, y: int): void {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        this.setFunctionModule(x + dx, y + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1)
      }
    }
  }

  private setFunctionModule(x: int, y: int, isDark: boolean): void {
    this.modules[y][x] = isDark
    this.isFunction[y][x] = true
  }

  private addEccAndInterleave(data: Readonly<Array<byte>>): Array<byte> {
    const ver: int = this.version
    const ecl: QrCodeEngine.Ecc = this.errorCorrectionLevel
    const numBlocks: int = NUM_ERROR_CORRECTION_BLOCKS[ecl.ordinal][ver]
    const blockEccLen: int = ECC_CODEWORDS_PER_BLOCK[ecl.ordinal][ver]
    const rawCodewords: int = Math.floor(getNumRawDataModules(ver) / 8)
    const numShortBlocks: int = numBlocks - (rawCodewords % numBlocks)
    const shortBlockLen: int = Math.floor(rawCodewords / numBlocks)

    const blocks: Array<Array<byte>> = []
    const rsDiv: Array<byte> = reedSolomonComputeDivisor(blockEccLen)
    for (let i = 0, k = 0; i < numBlocks; i++) {
      const dat: Array<byte> = data.slice(k, k + shortBlockLen - blockEccLen + (i < numShortBlocks ? 0 : 1))
      k += dat.length
      const ecc: Array<byte> = reedSolomonComputeRemainder(dat, rsDiv)
      if (i < numShortBlocks) dat.push(0)
      blocks.push(dat.concat(ecc))
    }

    const result: Array<byte> = []
    for (let i = 0; i < blocks[0].length; i++) {
      blocks.forEach((block, j) => {
        if (i !== shortBlockLen - blockEccLen || j >= numShortBlocks) result.push(block[i])
      })
    }
    return result
  }

  private drawCodewords(data: Readonly<Array<byte>>): void {
    let i: int = 0
    for (let right = this.size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5
      for (let vert = 0; vert < this.size; vert++) {
        for (let j = 0; j < 2; j++) {
          const x: int = right - j
          const upward: boolean = ((right + 1) & 2) === 0
          const y: int = upward ? this.size - 1 - vert : vert
          if (!this.isFunction[y][x] && i < data.length * 8) {
            this.modules[y][x] = getBit(data[i >>> 3], 7 - (i & 7))
            i++
          }
        }
      }
    }
  }

  private getAlignmentPatternPositions(): Array<int> {
    if (this.version === 1) return []
    const numAlign: int = Math.floor(this.version / 7) + 2
    const step: int = Math.floor((this.version * 8 + numAlign * 3 + 5) / (numAlign * 4 - 4)) * 2
    const result: Array<int> = [6]
    for (let pos = this.size - 7; result.length < numAlign; pos -= step) result.splice(1, 0, pos)
    return result
  }
}

export namespace QrCodeEngine {
  export class Ecc {
    public static readonly LOW = new Ecc(0, 1)
    public static readonly MEDIUM = new Ecc(1, 0)
    public static readonly QUARTILE = new Ecc(2, 3)
    public static readonly HIGH = new Ecc(3, 2)

    private constructor(
      public readonly ordinal: int,
      public readonly formatBits: int
    ) {}
  }
}
