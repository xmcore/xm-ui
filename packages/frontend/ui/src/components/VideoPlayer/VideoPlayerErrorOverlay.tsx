import { Show, createSignal } from 'solid-js'
import { Button } from '../Button'
import { openExternalUrl, copyToClipboard } from '../../utils/openExternalUrl'

export interface VideoPlayerErrorOverlayProps {
  isRetrying: boolean
  /** 仅微信视频号等专属场景传入；普通本地/直链播放严禁传入 */
  channelsUrl?: string
  /** 外部打开回调；无 channelsUrl 时须配合 externalActionLabel，禁止默认真空回调 */
  onOpenExternal?: () => void
  /** 外部打开按钮文案（无 channelsUrl 时的通用文案） */
  externalActionLabel?: string
  onRetry?: () => void
  /** 通用错误标题（非视频号） */
  errorTitle?: string
  /** 通用错误说明（非视频号） */
  errorDescription?: string
}

/**
 * 视频播放器异常恢复层
 * 微信视频号文案仅在传入 channelsUrl 时渲染；默认态保持产品无关的通用提示
 */
export function VideoPlayerErrorOverlay(props: VideoPlayerErrorOverlayProps) {
  const [copied, setCopied] = createSignal(false)
  const [opening, setOpening] = createSignal(false)
  const isChannels = () => Boolean(props.channelsUrl)

  const handleOpenExternal = () => {
    setOpening(true)
    setTimeout(() => setOpening(false), 2500)
    if (props.onOpenExternal) {
      props.onOpenExternal()
    } else if (props.channelsUrl) {
      void openExternalUrl(props.channelsUrl)
    }
  }

  const handleCopyLink = async () => {
    if (!props.channelsUrl) return
    const ok = await copyToClipboard(props.channelsUrl)
    if (ok) {
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    }
  }

  const showExternalBtn = () =>
    Boolean(props.channelsUrl || (props.onOpenExternal && props.externalActionLabel))

  return (
    <div class="absolute inset-0 flex items-center justify-center bg-[rgba(0,0,0,0.85)] z-20 p-6 text-center text-white">
      <Show
        when={!props.isRetrying}
        fallback={
          <div class="flex flex-col items-center gap-3 max-w-sm">
            <span class="i-carbon-circle-dash animate-spin text-3xl text-[var(--brand)]" />
            <h4 class="text-sm font-semibold">正在自动恢复视频流...</h4>
            <p class="text-xs text-[rgba(255,255,255,0.6)] leading-relaxed">
              检测到直链可能已失效，正在重新提取并恢复播放
            </p>
          </div>
        }
      >
        <div class="flex flex-col items-center gap-3.5 max-w-md bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.1)] p-6 rounded-2xl shadow-2xl">
          <Show
            when={isChannels()}
            fallback={
              <>
                <div class="w-12 h-12 rounded-full bg-[rgba(245,158,11,0.15)] border border-[rgba(245,158,11,0.3)] flex items-center justify-center text-amber-400">
                  <span class="i-carbon-warning-alt text-2xl" />
                </div>
                <div>
                  <h4 class="text-sm font-semibold text-white">
                    {props.errorTitle || '视频加载遇到异常'}
                  </h4>
                  <p class="text-xs text-[rgba(255,255,255,0.65)] leading-relaxed mt-1.5">
                    {props.errorDescription ||
                      '文件可能尚未下载完整、格式不受内置播放器支持，或网络连接异常。可重试，或使用系统播放器打开。'}
                  </p>
                </div>
              </>
            }
          >
            <div class="w-14 h-14 rounded-full bg-[var(--brand-10)] border border-[rgba(var(--brand-rgb),0.35)] flex items-center justify-center text-[var(--brand)]">
              <span class="i-carbon-logo-wechat text-2xl" />
            </div>
            <div>
              <h4 class="text-base font-semibold text-white">视频号官方动态</h4>
              <p class="text-xs text-[rgba(255,255,255,0.7)] leading-relaxed mt-1.5 max-w-sm">
                该内容受平台专有流加密与时效鉴权保护。可在官方客户端或浏览器中观看原画；若本地已缓存可尝试同步续播。
              </p>
            </div>
          </Show>

          <div class="flex items-center gap-2.5 mt-2 flex-wrap justify-center">
            <Show when={showExternalBtn()}>
              <Button
                size="sm"
                variant="primary"
                class="!rounded-xl"
                onClick={handleOpenExternal}
              >
                <span class={opening() ? 'i-carbon-circle-dash animate-spin mr-1.5' : 'i-carbon-launch mr-1.5'} />
                {opening()
                  ? '正在打开...'
                  : isChannels()
                    ? '在浏览器中观看完整视频'
                    : props.externalActionLabel || '在浏览器中打开'}
              </Button>
            </Show>

            <Show when={isChannels() && props.onRetry}>
              <Button size="sm" variant="secondary" class="!rounded-xl" onClick={() => props.onRetry?.()}>
                <span class="i-carbon-renew mr-1.5" />
                检测并同步本地流
              </Button>
            </Show>

            <Show when={isChannels()}>
              <Button size="sm" variant="secondary" class="!rounded-xl" onClick={handleCopyLink}>
                <span class={copied() ? 'i-carbon-checkmark mr-1.5' : 'i-carbon-copy mr-1.5'} />
                {copied() ? '已复制链接' : '复制直链'}
              </Button>
            </Show>

            <Show when={!isChannels() && props.onRetry}>
              <Button size="sm" variant="secondary" class="!rounded-xl" onClick={() => props.onRetry?.()}>
                <span class="i-carbon-renew mr-1.5" />
                重新尝试
              </Button>
            </Show>
          </div>
        </div>
      </Show>
    </div>
  )
}
