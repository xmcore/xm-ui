/** Tauri 桌面端本地微信头像：由宿主注入绝对 URL（如 127.0.0.1:42041） */
export type LocalWechatAvatarUrlResolver = (apiPath: string) => string;

let resolver: LocalWechatAvatarUrlResolver | null = null;

export function configureLocalWechatAvatarUrlResolver(fn: LocalWechatAvatarUrlResolver | null) {
  resolver = fn;
}

export function buildLocalWechatAvatarApiPath(wxidOrKey: string): string {
  const id = (wxidOrKey ?? '').trim();
  if (!id) return '';
  return `/api/avatar/${encodeURIComponent(id)}`;
}

/** 将 `/api/avatar/*` 或绝对/外链地址规范为可在 WebView 加载的 src */
export function resolveLocalWechatAvatarDisplayUrl(raw?: string | null): string | undefined {
  const s = (raw ?? '').trim();
  if (!s) return undefined;
  if (s.startsWith('http://') || s.startsWith('https://') || s.startsWith('data:') || s.startsWith('xm-avatar://')) {
    return s;
  }
  const apiPath = s.startsWith('/api/avatar') || s.startsWith('/avatar/')
    ? s.startsWith('/avatar/') && !s.startsWith('/api/')
      ? `/api${s}`
      : s
    : buildLocalWechatAvatarApiPath(s);
  if (!apiPath) return undefined;
  return resolver ? resolver(apiPath) : apiPath;
}