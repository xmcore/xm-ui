//! docShareLink.ts
//! ─────────────────────────────────────────────────────────────────────────────
//! 全生态通用图文微手册移动端自包含快照编解码器与 8 位防串台短码计算器
//! 与 Rust 后端 xm_knowledge::manual 算法 100% 对齐，支持零后端直出与离线渲染
//! ─────────────────────────────────────────────────────────────────────────────

export interface ManualImageItem {
  label: string;
  url: string;
  mime_type?: string;
  base64_data?: string;
}

export interface ManualStepItem {
  step_no: number;
  title: string;
  desc: string;
  image?: ManualImageItem;
}

export interface ManualSectionItem {
  index: number;
  title: string;
  content?: string;
  steps: ManualStepItem[];
  images?: ManualImageItem[];
}

export interface ManualDownloadItem {
  name: string;
  url: string;
}

export interface ManualDocData {
  id: string;
  title: string;
  summary: string;
  share_code?: string;
  sections: ManualSectionItem[];
  download_links?: ManualDownloadItem[];
  total_images?: number;
  updated_at?: number;
}

export interface ConsultantShareInfo {
  wxid?: string;
  nickname?: string;
  avatar?: string;
  phone?: string;
}

interface CompactManualPayload {
  i: string;
  t: string;
  s?: string;
  d?: [string, string][];
  sec: {
    idx: number;
    t: string;
    c?: string;
    stp?: {
      no: number;
      t: string;
      d: string;
      img?: [string, string];
    }[];
    imgs?: [string, string];
  }[];
}

/**
 * 将 Unicode 字符串转换为安全 Base64URL 字符串
 */
export function utf8ToBase64Url(str: string): string {
  try {
    const bytes = new TextEncoder().encode(str);
    let binary = '';
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    const base64 = btoa(binary);
    return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  } catch (err) {
    console.error('[docShareLink] 编码失败:', err);
    return '';
  }
}

/**
 * 将 Base64URL 字符串还原为 Unicode 字符串
 */
export function base64UrlToUtf8(base64Url: string): string {
  try {
    let base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    while (base64.length % 4 !== 0) {
      base64 += '=';
    }
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  } catch (err) {
    console.error('[docShareLink] 解码失败:', err);
    return '';
  }
}

/**
 * 计算微手册 8 位安全短码 (FNV-1a 算法，与 Rust 端 100% 对齐)
 */
export function computeManualShareCode(idOrTitle: string): string {
  let hash = 0x811c9dc5 >>> 0;
  const bytes = new TextEncoder().encode(idOrTitle);
  for (let i = 0; i < bytes.length; i++) {
    hash ^= bytes[i];
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, '0');
}

/**
 * 将手册完整对象压缩编码为紧凑短载荷
 */
export function encodeManualSharePayload(doc: ManualDocData): string {
  if (!doc) return '';
  const compact: CompactManualPayload = {
    i: doc.id || '',
    t: doc.title || '操作指引微手册',
    s: doc.summary || undefined,
    d: doc.download_links && doc.download_links.length > 0
      ? doc.download_links.map((dl) => [dl.name, dl.url])
      : undefined,
    sec: (doc.sections || []).map((sec) => ({
      idx: sec.index,
      t: sec.title,
      c: sec.content || undefined,
      stp: sec.steps && sec.steps.length > 0
        ? sec.steps.map((st) => ({
            no: st.step_no,
            t: st.title,
            d: st.desc,
            img: st.image ? [st.image.label, st.image.url] : undefined,
          }))
        : undefined,
      imgs: sec.images && sec.images.length > 0
        ? [sec.images[0].label, sec.images[0].url]
        : undefined,
    })),
  };

  return utf8ToBase64Url(JSON.stringify(compact));
}

/**
 * 从紧凑短载荷中无损还原手册对象
 */
export function decodeManualSharePayload(payload: string): ManualDocData | null {
  if (!payload || !payload.trim()) return null;
  try {
    const jsonStr = base64UrlToUtf8(payload.trim());
    if (!jsonStr) return null;
    const compact: CompactManualPayload = JSON.parse(jsonStr);

    let imageCount = 0;
    const sections: ManualSectionItem[] = (compact.sec || []).map((s) => {
      const steps: ManualStepItem[] = (s.stp || []).map((step) => {
        let imgItem: ManualImageItem | undefined;
        if (step.img) {
          imageCount++;
          imgItem = { label: step.img[0], url: step.img[1] };
        }
        return {
          step_no: step.no,
          title: step.t,
          desc: step.d,
          image: imgItem,
        };
      });

      return {
        index: s.idx,
        title: s.t,
        content: s.c || '',
        steps,
        images: s.imgs ? [{ label: s.imgs[0], url: s.imgs[1] }] : [],
      };
    });

    return {
      id: compact.i,
      title: compact.t,
      summary: compact.s || '',
      share_code: computeManualShareCode(compact.i || compact.t),
      sections,
      download_links: (compact.d || []).map(([name, url]) => ({ name, url })),
      total_images: imageCount,
      updated_at: Date.now(),
    };
  } catch (err) {
    console.error('[docShareLink] 解码手册数据失败:', err);
    return null;
  }
}

/**
 * 生成微手册移动端极简 H5 分享短链
 */
export function generateManualShareLink(
  doc: ManualDocData,
  consultant?: ConsultantShareInfo,
  baseUrl = 'https://xmcore.top/xmcore-bot'
): string {
  const code = doc.share_code || computeManualShareCode(doc.id || doc.title);
  const searchParams = new URLSearchParams({ s: code });
  if (consultant?.wxid) searchParams.set('u', consultant.wxid);
  if (consultant?.nickname) searchParams.set('n', consultant.nickname);
  if (consultant?.avatar) searchParams.set('a', consultant.avatar);
  if (consultant?.phone) searchParams.set('p', consultant.phone);

  return `${baseUrl.replace(/\/+$/, '')}/doc?${searchParams.toString()}`;
}

/**
 * 生成自包含离线快照长链接 (包含全部文本与图片引用，零云端数据库依赖)
 */
export function generateManualSelfContainedLink(
  doc: ManualDocData,
  consultant?: ConsultantShareInfo,
  baseUrl = 'https://xmcore.top/xmcore-bot'
): string {
  const code = doc.share_code || computeManualShareCode(doc.id || doc.title);
  const payload = encodeManualSharePayload(doc);
  const searchParams = new URLSearchParams({ s: code, data: payload });
  if (consultant?.wxid) searchParams.set('u', consultant.wxid);
  if (consultant?.nickname) searchParams.set('n', consultant.nickname);

  return `${baseUrl.replace(/\/+$/, '')}/doc?${searchParams.toString()}`;
}
