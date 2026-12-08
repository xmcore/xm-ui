export interface QrCodeColorOptions {
  dark?: string
  light?: string
}

export interface QrCodeOptions {
  width?: number
  margin?: number
  color?: QrCodeColorOptions
  errorCorrectionLevel?: 'L' | 'M' | 'Q' | 'H'
}
