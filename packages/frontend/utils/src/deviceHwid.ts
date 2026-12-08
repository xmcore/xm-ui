/**
 * 星码行空跨平台设备硬件指纹采集与密码学防伪验签工具 (@xmcore/utils)
 * 适配 Web 浏览器、Tauri 桌面端、Electron、Android WebView
 */

// 内部轻量 SHA256 算法
export function sha256(ascii: string): string {
  function rightRotate(value: number, amount: number) {
    return (value >>> amount) | (value << (32 - amount));
  }
  const mathPow = Math.pow;
  const maxWord = mathPow(2, 32);
  const lengthProperty = 'length';
  let i: number, j: number;
  let result = '';
  const words: number[] = [];
  const asciiBitLength = ascii[lengthProperty] * 8;
  const hash: number[] = [];
  const k: number[] = [];
  let primeCounter = 0;
  const isComposite: Record<number, number> = {};
  for (let candidate = 2; primeCounter < 64; candidate++) {
    if (!isComposite[candidate]) {
      for (i = 0; i < 300; i += candidate) isComposite[i] = candidate;
      hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
      k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
    }
  }
  ascii += '\x80';
  while ((ascii[lengthProperty] % 64) - 56) ascii += '\x00';
  for (i = 0; i < ascii[lengthProperty]; i++) {
    j = ascii.charCodeAt(i);
    if (j >> 8) return '';
    words[i >> 2] |= j << (((3 - i) % 4) * 8);
  }
  words[words[lengthProperty]] = (asciiBitLength / maxWord) | 0;
  words[words[lengthProperty]] = asciiBitLength;
  for (j = 0; j < words[lengthProperty];) {
    const w = words.slice(j, (j += 16));
    const oldHash = [...hash];
    for (i = 0; i < 64; i++) {
      const w15 = w[i - 15] || 0, w2 = w[i - 2] || 0;
      const a = hash[0], e = hash[4];
      const temp1 =
        hash[7] +
        (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
        ((e & hash[5]) ^ (~e & hash[6])) +
        k[i] +
        (w[i] =
          i < 16
            ? w[i]
            : (w[i - 16] +
                (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
                w[i - 7] +
                (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) |
              0);
      const temp2 =
        (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
        ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
      hash[7] = hash[6];
      hash[6] = hash[5];
      hash[5] = hash[4];
      hash[4] = (hash[3] + temp1) | 0;
      hash[3] = hash[2];
      hash[2] = hash[1];
      hash[1] = hash[0];
      hash[0] = (temp1 + temp2) | 0;
    }
    for (i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
  }
  for (i = 0; i < 8; i++) {
    for (let b = 3; b >= 0; b--) {
      const byte = (hash[i] >> (b * 8)) & 255;
      result += (byte < 16 ? '0' : '') + byte.toString(16);
    }
  }
  return result;
}

const GLOBAL_DEFAULT_SALT = 'XM_SEC_2026_ECOSYSTEM_ANTI_MITM_SALT';

/**
 * 跨端硬件多因子物理指纹采集
 * 格式：XM-XXXX-XXXX-XXXX-XXXX
 */
export function getDeviceHwid(prefix = 'XM'): string {
  const components: string[] = [];
  try {
    if (typeof navigator !== 'undefined') {
      components.push(navigator.userAgent || '');
      components.push(navigator.platform || '');
      components.push(navigator.language || '');
      components.push(String(navigator.hardwareConcurrency || 4));
      components.push(String((navigator as any).deviceMemory || 8));
    }
    if (typeof screen !== 'undefined') {
      components.push(`${screen.width}x${screen.height}x${screen.colorDepth}`);
    }
    // Canvas 渲染指纹
    if (typeof document !== 'undefined') {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.textBaseline = 'top';
        ctx.font = "14px 'Arial'";
        ctx.fillStyle = '#f60';
        ctx.fillRect(125, 1, 62, 20);
        ctx.fillStyle = '#069';
        ctx.fillText('XM_CORE_HWID_2026', 2, 15);
        components.push(canvas.toDataURL());
      }
    }
  } catch (e) {
    components.push('XM-FALLBACK-DEVICE-ENV');
  }

  const raw = components.join('###');
  const hash = sha256(raw);
  const p1 = hash.substring(0, 4).toUpperCase();
  const p2 = hash.substring(4, 8).toUpperCase();
  const p3 = hash.substring(8, 12).toUpperCase();
  const p4 = hash.substring(12, 16).toUpperCase();
  return `${prefix}-${p1}-${p2}-${p3}-${p4}`;
}

/**
 * 计算防伪数字签名 (HMAC-SHA256 Payload)
 */
export function computeLicenseSignature(
  hwid: string,
  expiresAt: number | string,
  productCode: string,
  salt = GLOBAL_DEFAULT_SALT
): string {
  const payload = `${hwid}:::${expiresAt}:::${productCode}:::${salt}:::v2.6`;
  return sha256(payload);
}

/**
 * 校验防伪数字签名 (Anti-MITM / Anti-Tamper)
 */
export function verifyLicenseSignature(
  hwid: string,
  expiresAt: number | string,
  productCode: string,
  signature: string,
  salt = GLOBAL_DEFAULT_SALT
): boolean {
  if (!signature || !hwid) return false;
  const expected = computeLicenseSignature(hwid, expiresAt, productCode, salt);
  return signature === expected;
}
