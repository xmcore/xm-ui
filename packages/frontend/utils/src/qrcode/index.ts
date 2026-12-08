import { toCanvas, toDataURL } from './renderer';
import type { QrCodeOptions, QrCodeColorOptions } from './types';
export type { QrCodeOptions, QrCodeColorOptions }
export { toCanvas, toDataURL }

export const QRCode = {
  toCanvas,
  toDataURL,
}

export default QRCode
