import { Show, createSignal, createMemo, createEffect } from '../../utils/solidCompat';
import { Button } from '../../components/Button';
import { Dialog } from '../../components/Dialog';
import { IconButton } from '../../components/IconButton';
import { Tooltip } from '../../components/Tooltip';
import { toast } from '../../components/Toast';
import { analyzeBackdropBrightness, compressBackdropImage } from './safeAreaEngine';
import type { HeaderBackdropConfig, HeaderBackdropTheme } from './types';

export interface HeaderBackdropLayerProps {
  config?: HeaderBackdropConfig;
  safeTop: number;
  scrollTop: number;
  onThemeChange?: (theme: HeaderBackdropTheme) => void;
}

/** 读取持久化的自定义背景图 */
export function readStoredBackdrop(storageKey?: string): string | null {
  if (!storageKey || typeof localStorage === 'undefined') return null;
  try {
    return localStorage.getItem(storageKey) || null;
  } catch {
    return null;
  }
}

/** 写入持久化的自定义背景图 */
export function writeStoredBackdrop(storageKey: string | undefined, url: string | null): void {
  if (!storageKey || typeof localStorage === 'undefined') return;
  try {
    if (url) localStorage.setItem(storageKey, url);
    else localStorage.removeItem(storageKey);
  } catch {
    /* 隐私模式或超限忽略 */
  }
}

/**
 * HeaderBackdropLayer — 刘海穿透 + 渐隐视觉背景层
 *
 * 从屏幕最顶端（刘海/状态栏下方）一直铺到头像/标题区域，
 * 通过 CSS mask-image 从上到下平滑渐隐消融进页面浅灰底色 (#f9fafb)。
 */
export function HeaderBackdropLayer(props: HeaderBackdropLayerProps) {
  const mode = () => props.config?.mode ?? 'none';
  const fadeHeight = () => props.config?.fadeHeight ?? 180;
  const activeImage = () => props.config?.imageUrl ?? null;

  // 滚动时逐渐淡出穿透背景，确保长文阅读时顶部导航清晰利落
  const scrollOpacity = createMemo(() => {
    const st = props.scrollTop;
    if (st <= 4) return 1;
    return Math.max(0, 1 - st / 110);
  });

  // 采样自定义背景图顶部亮度，联动顶栏图标反色与系统状态栏明暗
  createEffect(
    () => ({ m: mode(), img: activeImage() }),
    async ({ m, img }) => {
      if (m === 'none' || !img) {
        props.onThemeChange?.('light');
        props.config?.onThemeDetected?.('light');
        return;
      }
      const detected = await analyzeBackdropBrightness(img);
      props.onThemeChange?.(detected);
      props.config?.onThemeDetected?.(detected);
    },
  );

  return (
    <Show when={mode() !== 'none'}>
      <div
        aria-hidden="true"
        class="pointer-events-none select-none absolute inset-x-0 top-0 z-0 overflow-hidden transition-opacity duration-150"
        style={{
          height: `calc(${props.safeTop}px + ${fadeHeight()}px)`,
          opacity: String(scrollOpacity()),
        }}
      >
        <Show
          when={mode() === 'bleed-fade' && activeImage()}
          fallback={
            <div
              class="w-full h-full"
              style={{
                background:
                  'linear-gradient(180deg, rgba(var(--brand-rgb, 37, 99, 235), 0.14) 0%, rgba(var(--brand-rgb, 37, 99, 235), 0.04) 55%, rgba(249, 250, 251, 0) 100%)',
              }}
            />
          }
        >
          {(imgUrl) => (
            <div
              class="w-full h-full bg-cover bg-center"
              style={{
                'background-image': `url("${imgUrl()}")`,
                '-webkit-mask-image':
                  'linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.78) 45%, rgba(0,0,0,0) 100%)',
                'mask-image':
                  'linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.78) 45%, rgba(0,0,0,0) 100%)',
              }}
            />
          )}
        </Show>
      </div>
    </Show>
  );
}

export interface HeaderBackdropPickerProps {
  config?: HeaderBackdropConfig;
  currentImage: string | null;
  isDarkHeader: boolean;
  onImageChange: (url: string | null) => void;
}

/**
 * HeaderBackdropPicker — 头部背景图片设置按钮 + 上传预览 Dialog
 */
export function HeaderBackdropPicker(props: HeaderBackdropPickerProps) {
  const [open, setOpen] = createSignal(false);
  const [draftUrl, setDraftUrl] = createSignal<string | null>(null);
  const [processing, setProcessing] = createSignal(false);
  let fileInputRef: HTMLInputElement | undefined;

  const openModal = () => {
    setDraftUrl(props.currentImage);
    setOpen(true);
  };

  const handleFileChange = async (e: Event) => {
    const input = e.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('请选择图片文件（PNG / JPG / WebP）');
      return;
    }
    setProcessing(true);
    try {
      const dataUrl = await compressBackdropImage(file);
      setDraftUrl(dataUrl);
    } catch {
      toast.error('图片处理失败，请更换图片重试');
    } finally {
      setProcessing(false);
    }
  };

  const handleConfirm = () => {
    props.onImageChange(draftUrl());
    setOpen(false);
    toast.success(draftUrl() ? '顶部渐隐背景已更新' : '已恢复默认品牌渐隐背景');
  };

  return (
    <>
      <Tooltip content="自定义顶部背景" placement="bottom">
        <IconButton
          icon="i-carbon-image"
          size="sm"
          variant="ghost"
          aria-label="自定义顶部背景"
          class={
            props.isDarkHeader
              ? '!text-white hover:!bg-[rgba(255,255,255,0.16)]'
              : '!text-[var(--text-secondary)] hover:!text-[var(--brand)]'
          }
          onClick={openModal}
        />
      </Tooltip>

      <Dialog
        open={open()}
        onClose={() => setOpen(false)}
        title="顶部渐隐背景设置"
        width="480px"
        cancelText="取消"
        okText="应用背景"
        okLoading={processing()}
        onOk={handleConfirm}
      >
        <div class="flex flex-col gap-4">
          <div class="relative w-full h-36 rounded-xl border border-[var(--border)] bg-[#f9fafb] overflow-hidden">
            <Show
              when={draftUrl()}
              fallback={
                <div
                  class="w-full h-full flex items-center justify-center text-xs text-[var(--text-muted)]"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(var(--brand-rgb, 37, 99, 235), 0.16) 0%, #f9fafb 100%)',
                  }}
                >
                  当前为默认品牌色渐隐背景
                </div>
              }
            >
              {(url) => (
                <div
                  class="w-full h-full bg-cover bg-center"
                  style={{
                    'background-image': `url("${url()}")`,
                    '-webkit-mask-image':
                      'linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.7) 55%, rgba(0,0,0,0) 100%)',
                    'mask-image':
                      'linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.7) 55%, rgba(0,0,0,0) 100%)',
                  }}
                />
              )}
            </Show>
            <div class="absolute inset-x-0 bottom-2 px-3 flex items-center justify-between text-[11px] text-[var(--text-muted)]">
              <span>刘海至头像区域自动渐隐过渡</span>
            </div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            class="hidden"
            onChange={(e) => void handleFileChange(e)}
          />

          <div class="flex items-center justify-between gap-2">
            <Button
              size="sm"
              variant="outline"
              loading={processing()}
              onClick={() => fileInputRef?.click()}
            >
              <span class="i-carbon-upload mr-1.5" />
              选择本地图片
            </Button>

            <Show when={draftUrl()}>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setDraftUrl(null)}
              >
                <span class="i-carbon-reset mr-1" />
                恢复默认渐变
              </Button>
            </Show>
          </div>
        </div>
      </Dialog>
    </>
  );
}
