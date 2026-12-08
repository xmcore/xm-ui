import { createSignal, Show } from 'solid-js';
import { Button } from '../Button';
import { IconButton } from '../IconButton';
import { Input } from '../Input';
import { SegmentedControl } from '../SegmentedControl';
import { Tag } from '../Tag';
import { Empty } from '../Empty';

export type SitePreviewViewport = 'desktop' | 'tablet' | 'mobile';

export interface SitePreviewFrameProps {
  url?: string;
  srcDoc?: string;
  title?: string;
  statusLabel?: string;
  statusType?: 'success' | 'warning' | 'danger' | 'brand' | 'default';
  viewport?: SitePreviewViewport;
  onViewportChange?: (vp: SitePreviewViewport) => void;
  onOpenExternal?: (url: string) => void;
  height?: string;
  class?: string;
}

const VIEWPORT_WIDTH: Record<SitePreviewViewport, string> = {
  desktop: '100%',
  tablet: '768px',
  mobile: '375px',
};

export function SitePreviewFrame(props: SitePreviewFrameProps) {
  const [innerViewport, setInnerViewport] = createSignal<SitePreviewViewport>('desktop');
  const [reloadNonce, setReloadNonce] = createSignal(0);

  const activeViewport = () => props.viewport ?? innerViewport();
  const handleViewportChange = (val: string) => {
    const next = val as SitePreviewViewport;
    setInnerViewport(next);
    props.onViewportChange?.(next);
  };

  const hasSource = () => Boolean(props.url || props.srcDoc);

  return (
    <div class={['rounded-xl border border-gray-200 bg-white overflow-hidden flex flex-col', props.class]}>
      <div class="px-3 py-2 border-b border-gray-100 bg-[#f9fafb] flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-2 min-w-0 flex-1">
          <Show when={props.statusLabel}>
            <Tag type={props.statusType ?? 'brand'} size="sm">{props.statusLabel}</Tag>
          </Show>
          <div class="flex-1 min-w-[160px] max-w-md">
            <Input
              size="sm"
              readOnly
              clearable={false}
              pasteable={false}
              copyable={Boolean(props.url)}
              prefixIcon="i-carbon-globe"
              value={props.url ?? (props.srcDoc ? 'local://sandbox-preview' : '暂无预览地址')}
            />
          </div>
        </div>

        <div class="flex items-center gap-2">
          <SegmentedControl
            size="sm"
            dense
            value={activeViewport()}
            onChange={handleViewportChange}
            options={[
              { label: '桌面', value: 'desktop' },
              { label: '平板', value: 'tablet' },
              { label: '手机', value: 'mobile' },
            ]}
          />
          <IconButton
            size="sm"
            variant="ghost"
            icon="i-carbon-renew"
            title="刷新预览"
            disabled={!hasSource()}
            onClick={() => setReloadNonce((n) => n + 1)}
          />
          <Show when={props.url}>
            <Button
              size="sm"
              variant="outline"
              icon="i-carbon-launch"
              onClick={() => {
                if (props.onOpenExternal && props.url) props.onOpenExternal(props.url);
                else if (props.url) window.open(props.url, '_blank', 'noopener,noreferrer');
              }}
            >
              新窗打开
            </Button>
          </Show>
        </div>
      </div>

      <div
        class="w-full bg-[#f3f4f6] flex items-center justify-center overflow-auto p-3"
        style={{ height: props.height ?? '460px' }}
      >
        <Show
          when={hasSource()}
          fallback={
            <Empty
              icon="i-carbon-browser"
              title="暂无可预览站点"
              description="上传站点包或选择已发布版本后，即可在此实时预览多端效果"
            />
          }
        >
          <div
            class="h-full bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden transition-all duration-200"
            style={{ width: VIEWPORT_WIDTH[activeViewport()], 'max-width': '100%' }}
          >
            <iframe
              data-reload={reloadNonce()}
              title={props.title ?? '站点沙箱预览'}
              src={props.url}
              srcdoc={props.url ? undefined : props.srcDoc}
              sandbox="allow-scripts allow-same-origin allow-forms"
              class="w-full h-full border-0 bg-white"
            />
          </div>
        </Show>
      </div>
    </div>
  );
}
