import { Component, Show } from 'solid-js';
import { filePreview } from '../FilePreview';

export interface ParsedLocationCard {
  name: string;
  addr?: string;
  lat?: string;
  lng?: string;
}

/** 解析 `[位置卡]{...json}` 或降级 `[位置] 名称` */
export function parseLocationContent(content?: string): ParsedLocationCard | null {
  const t = (content || '').trim();
  if (t.startsWith('[位置卡]')) {
    try {
      const raw = JSON.parse(t.slice('[位置卡]'.length));
      return {
        name: String(raw.name || raw.n || '位置'),
        addr: raw.addr || raw.a || undefined,
        lat: raw.lat ? String(raw.lat) : undefined,
        lng: raw.lng ? String(raw.lng) : undefined,
      };
    } catch {
      return { name: '位置' };
    }
  }
  if (t.startsWith('[位置]')) {
    return { name: t.replace(/^\[位置\]\s*/, '').trim() || '位置' };
  }
  return null;
}

/** 生成会话流与配置页共用的 `[位置卡]…` 契约串 */
export function buildLocationPreviewContent(meta: ParsedLocationCard): string {
  const payload: Record<string, string> = { name: meta.name || '位置' };
  if (meta.addr) payload.addr = meta.addr;
  if (meta.lat) payload.lat = meta.lat;
  if (meta.lng) payload.lng = meta.lng;
  return `[位置卡]${JSON.stringify(payload)}`;
}

interface WechatLocationCardProps {
  content?: string;
  isSelf?: boolean;
  class?: string;
}

function buildMapsUrl(c: ParsedLocationCard): string {
  if (!c.lat || !c.lng) return '';
  return `https://uri.amap.com/marker?position=${c.lng},${c.lat}&name=${encodeURIComponent(c.name)}`;
}

/** 微信位置分享气泡 — 点击接入全局 filePreview 位置预览 */
export const WechatLocationCard: Component<WechatLocationCardProps> = (props) => {
  const card = () => parseLocationContent(props.content);

  const openPreview = () => {
    const c = card();
    if (!c) return;
    filePreview.open({
      fileType: 'location',
      filename: c.name || '位置',
      url: buildMapsUrl(c) || undefined,
      location: { name: c.name, addr: c.addr, lat: c.lat, lng: c.lng },
      fullScreen: true,
    });
  };

  return (
    <Show when={card()} fallback={<span>{props.content}</span>}>
      {(c) => (
        <div
          class={[
            'w-[220px] rounded-xl border select-none text-left shadow-xs cursor-pointer hover:border-[var(--brand)] transition-colors',
            props.isSelf ? 'bg-[rgba(255,255,255,0.95)] border-[rgba(255,255,255,0.4)]' : 'bg-white border-[#e5e7eb]',
            props.class,
          ]}
          onClick={openPreview}
        >
          <div class="h-[72px] rounded-t-xl overflow-hidden bg-gradient-to-br from-[var(--brand-10)] to-[#e0f2fe] flex items-center justify-center relative">
            <span class="i-carbon-location-filled text-3xl text-[var(--brand)] drop-shadow-sm" />
            <div class="absolute inset-0 opacity-30 bg-[radial-gradient(circle_at_30%_40%,rgba(var(--brand-rgb),0.45)_0,transparent_45%),radial-gradient(circle_at_70%_60%,#38bdf8_0,transparent_40%)]" />
          </div>
          <div class="px-2.5 py-2 flex flex-col gap-0.5">
            <span class="text-xs font-semibold text-gray-900 truncate">{c().name}</span>
            <Show when={c().addr}>
              <span class="text-[10px] text-gray-500 line-clamp-2 leading-snug">{c().addr}</span>
            </Show>
            <span class="text-[10px] text-[var(--brand)] mt-0.5 flex items-center gap-0.5">
              <span class="i-carbon-map text-[11px]" />
              点击预览位置
            </span>
          </div>
        </div>
      )}
    </Show>
  );
};
