export type bit = number
export type byte = number
export type int = number

export class QrSegment {
  public static makeBytes(data: Readonly<Array<byte>>): QrSegment {
    const bb: Array<bit> = []
    for (const b of data) appendBits(b, 8, bb)
    return new QrSegment(QrSegment.Mode.BYTE, data.length, bb)
  }

  public static makeNumeric(digits: string): QrSegment {
    if (!QrSegment.NUMERIC_REGEX.test(digits)) {
      throw new RangeError('String contains non-numeric characters')
    }
    const bb: Array<bit> = []
    for (let i = 0; i < digits.length; ) {
      const n: int = Math.min(digits.length - i, 3)
      appendBits(parseInt(digits.substring(i, i + n), 10), n * 3 + 1, bb)
      i += n
    }
    return new QrSegment(QrSegment.Mode.NUMERIC, digits.length, bb)
  }

  public static makeAlphanumeric(text: string): QrSegment {
    if (!QrSegment.ALPHANUMERIC_REGEX.test(text)) {
      throw new RangeError('String contains unencodable characters')
    }
    const bb: Array<bit> = []
    let i: int
    for (i = 0; i + 2 <= text.length; i += 2) {
      let temp: int = QrSegment.ALPHANUMERIC_CHARSET.indexOf(text.charAt(i)) * 45
      temp += QrSegment.ALPHANUMERIC_CHARSET.indexOf(text.charAt(i + 1))
      appendBits(temp, 11, bb)
    }
    if (i < text.length) {
      appendBits(QrSegment.ALPHANUMERIC_CHARSET.indexOf(text.charAt(i)), 6, bb)
    }
    return new QrSegment(QrSegment.Mode.ALPHANUMERIC, text.length, bb)
  }

  public static makeSegments(text: string): Array<QrSegment> {
    if (text === '') return []
    if (QrSegment.NUMERIC_REGEX.test(text)) return [QrSegment.makeNumeric(text)]
    if (QrSegment.ALPHANUMERIC_REGEX.test(text)) return [QrSegment.makeAlphanumeric(text)]
    return [QrSegment.makeBytes(QrSegment.toUtf8ByteArray(text))]
  }

  public constructor(
    public readonly mode: QrSegment.Mode,
    public readonly numChars: int,
    private readonly bitData: Array<bit>
  ) {
    if (numChars < 0) throw new RangeError('Invalid argument')
    this.bitData = bitData.slice()
  }

  public getData(): Array<bit> {
    return this.bitData.slice()
  }

  public static getTotalBits(segs: Readonly<Array<QrSegment>>, version: int): number {
    let result = 0
    for (const seg of segs) {
      const ccbits: int = seg.mode.numCharCountBits(version)
      if (seg.numChars >= (1 << ccbits)) return Infinity
      result += 4 + ccbits + seg.bitData.length
    }
    return result
  }

  private static toUtf8ByteArray(str: string): Array<byte> {
    const encoded = encodeURI(str)
    const result: Array<byte> = []
    for (let i = 0; i < encoded.length; i++) {
      if (encoded.charAt(i) !== '%') {
        result.push(encoded.charCodeAt(i))
      } else {
        result.push(parseInt(encoded.substring(i + 1, i + 3), 16))
        i += 2
      }
    }
    return result
  }

  private static readonly NUMERIC_REGEX: RegExp = /^[0-9]*$/
  private static readonly ALPHANUMERIC_REGEX: RegExp = /^[A-Z0-9 $%*+.\/:-]*$/
  private static readonly ALPHANUMERIC_CHARSET: string = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:'
}

export namespace QrSegment {
  export class Mode {
    public static readonly NUMERIC = new Mode(0x1, [10, 12, 14])
    public static readonly ALPHANUMERIC = new Mode(0x2, [9, 11, 13])
    public static readonly BYTE = new Mode(0x4, [8, 16, 16])
    public static readonly ECI = new Mode(0x7, [0, 0, 0])

    private constructor(
      public readonly modeBits: int,
      private readonly numBitsCharCount: [int, int, int]
    ) {}

    public numCharCountBits(ver: int): int {
      return this.numBitsCharCount[Math.floor((ver + 7) / 17)]
    }
  }
}

export function appendBits(val: int, len: int, bb: Array<bit>): void {
  if (len < 0 || len > 31 || val >>> len !== 0) throw new RangeError('Value out of range')
  for (let i = len - 1; i >= 0; i--) bb.push((val >>> i) & 1)
}

export function getBit(x: int, i: int): boolean {
  return ((x >>> i) & 1) !== 0
}
