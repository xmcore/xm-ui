import { Component, Show } from '../../utils/solidCompat';
import { Button } from '../Button';
import type { FilePreviewLocationMeta } from './types';
import { fpTheme } from './fpTheme';

export interface FilePreviewLocationViewProps {
  location?: FilePreviewLocationMeta;
  filename?: string;
  mapsUrl?: string;
}

/** 全局 FilePreview 位置预览视口（地图外链 + 地名摘要） */
export const FilePreviewLocationView: Component<FilePreviewLocationViewProps> = (props) => {
  const name = () => props.location?.name || props.filename || '位置';
  const addr = () => props.location?.addr || '';
  const lat = () => props.location?.lat || '';
  const lng = () => props.location?.lng || '';
  const mapsUrl = () => {
    if (props.mapsUrl) return props.mapsUrl;
    if (!lat() || !lng()) return '';
    return `https://uri.amap.com/marker?position=${lng()},${lat()}&name=${encodeURIComponent(name())}`;
  };

  return (
    <div
      class={`w-full max-w-lg mx-4 ${fpTheme.cardShell}`}
      onClick={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
    >
      <div class="h-40 relative flex items-center justify-center bg-gradient-to-br from-[rgba(var(--brand-rgb),0.35)] to-[rgba(56,189,248,0.25)]">
        <span class="i-carbon-location-filled text-6xl text-brand drop-shadow-sm" />
        <div class="absolute inset-0 opacity-40 bg-[radial-gradient(circle_at_30%_40%,rgba(255,255,255,0.35)_0,transparent_50%)]" />
      </div>
      <div class="px-5 py-4 flex flex-col gap-2 text-left">
        <h3 class="text-sm font-bold text-[var(--text-primary)] break-all">{name()}</h3>
        <Show when={addr()}>
          <p class="text-xs text-[var(--text-secondary)] leading-relaxed break-all">{addr()}</p>
        </Show>
        <Show when={lat() && lng()}>
          <p class="text-[10px] font-mono text-[var(--text-muted)]">
            {lat()}, {lng()}
          </p>
        </Show>
        <div class="pt-2 flex justify-end">
          <Show
            when={mapsUrl()}
            fallback={
              <span class="text-[11px] text-[var(--text-muted)]">暂无坐标，无法打开外部地图</span>
            }
          >
            <Button
              size="sm"
              variant="primary"
              onClick={() => window.open(mapsUrl(), '_blank', 'noopener,noreferrer')}
            >
              <span class="i-carbon-map text-xs mr-1" />
              打开地图
            </Button>
          </Show>
        </div>
      </div>
    </div>
  );
};

export default FilePreviewLocationView;
