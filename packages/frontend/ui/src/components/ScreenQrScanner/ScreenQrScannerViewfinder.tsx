/**
 * @xmcore/ui 桌面端透明扫码取景器核心视觉零件
 * 严格死锁单文件 ≤ 300 行红线 (铁律 35)
 */
import { Show } from 'solid-js'
import { Portal } from '@solidjs/web'
import { Button } from '../Button'
import { IconButton } from '../IconButton'
import type { ScreenQrScannerProps } from './types'
import { useScreenQrScanner } from './useScreenQrScanner'

export function ScreenQrScannerViewfinder(props: ScreenQrScannerProps) {
  const { scanning, successCode, setViewfinderRef } = useScreenQrScanner(props)

  const isDesktop = () =>
    typeof window !== 'undefined' &&
    Boolean((window as any).__TAURI_INTERNALS__ || (window as any).__TAURI__)

  // 核心约束：在桌面端环境下，扫码由独立的置顶透明悬浮小窗口 (qr_scanner_lens) 独占展示
  // 主窗口绝不渲染任何全屏遮罩，彻底杜绝主界面被遮盖、变黑的严重体验问题
  if (isDesktop()) {
    return null
  }

  const size = () => props.size || 260
  const brand = () => props.brandColor || 'var(--brand, #07c160)'

  return (
    <Portal>
      <Show when={props.open}>
        <div
          class="fixed inset-0 z-[99999] flex flex-col items-center justify-between select-none overflow-hidden"
          style={{
            background: 'rgba(0, 0, 0, 0.45)',
            'backdrop-filter': 'blur(2px)',
          }}
        >
          {/* 顶部可拖拽操作栏 (通过 data-tauri-drag-region 实现无缝整窗物理拖动) */}
          <div
            data-tauri-drag-region
            class="w-full flex items-center justify-between px-5 py-3 cursor-move bg-[rgba(15,15,18,0.7)] backdrop-blur-md text-[rgba(255,255,255,0.92)] shadow-md"
          >
            <div data-tauri-drag-region class="flex items-center gap-2 pointer-events-none">
              <span class="i-carbon-scan-alt text-base text-[var(--brand,#07c160)] animate-pulse" />
              <span class="text-xs font-medium tracking-wide">
                {props.hint || '透明取景扫码模式 · 按住此处拖动窗口覆盖二维码'}
              </span>
            </div>
            <div class="flex items-center gap-2 pointer-events-auto" style={{ '-webkit-app-region': 'no-drag' }}>
              <IconButton
                icon="i-carbon-close"
                size="sm"
                variant="ghost"
                onClick={props.onClose}
                title="退出扫码 (ESC)"
              />
            </div>
          </div>

          {/* 中央透明取景器主靶心 */}
          <div class="relative flex items-center justify-center my-auto">
            <div
              ref={setViewfinderRef}
              class="relative rounded-2xl overflow-hidden transition-all duration-300"
              style={{
                width: `${size()}px`,
                height: `${size()}px`,
                'box-shadow': '0 0 0 9999px rgba(0, 0, 0, 0.45)',
                background: 'transparent',
              }}
            >
              {/* 四角高精科技直角切边 (L 型亮角) */}
              <div
                class="absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 rounded-tl-lg pointer-events-none"
                style={{ 'border-color': brand() }}
              />
              <div
                class="absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 rounded-tr-lg pointer-events-none"
                style={{ 'border-color': brand() }}
              />
              <div
                class="absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 rounded-bl-lg pointer-events-none"
                style={{ 'border-color': brand() }}
              />
              <div
                class="absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 rounded-br-lg pointer-events-none"
                style={{ 'border-color': brand() }}
              />

              {/* 激光雷达扫描往复动画线 */}
              <Show when={scanning() && !successCode()}>
                <div
                  class="absolute left-2 right-2 pointer-events-none animate-scan-laser"
                  style={{
                    height: '2px',
                    background: `linear-gradient(90deg, transparent, ${brand()}, transparent)`,
                    'box-shadow': `0 0 14px 3px ${brand()}`,
                  }}
                />
              </Show>

              {/* 成功识别特效：绿光圈爆发 + 勾选完成 */}
              <Show when={successCode()}>
                <div class="absolute inset-0 flex flex-col items-center justify-center bg-[rgba(0,0,0,0.65)] backdrop-blur-sm animate-scale-in">
                  <div class="w-14 h-14 rounded-full flex items-center justify-center bg-[#07c160] text-white shadow-lg shadow-[rgba(7,193,96,0.5)] mb-2">
                    <span class="i-carbon-checkmark text-3xl font-bold" />
                  </div>
                  <span class="text-white text-xs font-semibold tracking-wider">
                    二维码已识别，正在授权...
                  </span>
                </div>
              </Show>
            </div>
          </div>

          {/* 底部引导栏与取消按钮（绝对水平居中，文字防折行） */}
          <div
            class="w-full flex flex-col items-center justify-center pb-7 pt-2 gap-2.5 pointer-events-auto px-4"
            style={{ '-webkit-app-region': 'no-drag' }}
          >
            <div class="px-4 py-1.5 rounded-full bg-[rgba(15,15,18,0.75)] border border-[rgba(255,255,255,0.15)] text-[rgba(255,255,255,0.92)] text-xs flex items-center justify-center gap-1.5 shadow-lg whitespace-nowrap">
              <span class="i-carbon-cursor-1 text-sm text-[var(--brand,#07c160)] flex-shrink-0" />
              <span class="text-center font-medium">移动取景框至微信登录二维码，即可秒级识别</span>
            </div>
            <Button
              size="sm"
              variant="secondary"
              icon="i-carbon-close"
              onClick={props.onClose}
              style={{ "border-radius": "999px", padding: "4px 18px", "font-size": "12px" }}
            >
              取消扫码
            </Button>
          </div>

          <style>{`
            @keyframes xm-scan-laser-glow {
              0% {
                top: 8px;
                opacity: 0.85;
              }
              50% {
                top: calc(100% - 12px);
                opacity: 1;
              }
              100% {
                top: 8px;
                opacity: 0.85;
              }
            }
            .animate-scan-laser {
              animation: xm-scan-laser-glow 2.2s cubic-bezier(0.4, 0, 0.2, 1) infinite;
            }
            @keyframes xm-scale-in {
              from {
                transform: scale(0.85);
                opacity: 0;
              }
              to {
                transform: scale(1);
                opacity: 1;
              }
            }
            .animate-scale-in {
              animation: xm-scale-in 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards;
            }
          `}</style>
        </div>
      </Show>
    </Portal>
  )
}
