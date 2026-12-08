import { Component, Show } from 'solid-js';
import { Button } from '../Button';

export interface ChannelQrScanCardProps {
  platform: 'qq' | 'wechat' | 'whatsapp';
  qrCodeBase64?: string | null;
  isStartingDaemon?: boolean;
  isDaemonRunning?: boolean;
  daemonPid?: number | null;
  onStartDaemon?: () => void;
  onStopDaemon?: () => void;
  onRefreshQr?: () => void;
  onSwitchToMock?: () => void;
}

export const ChannelQrScanCard: Component<ChannelQrScanCardProps> = (props) => {
  const brandColor = () => {
    switch (props.platform) {
      case 'qq': return '#12B7F5';
      case 'whatsapp': return '#25D366';
      default: return '#07C160';
    }
  };

  return (
    <div class="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 text-xs flex flex-col items-center justify-center text-center space-y-3 transition-all">
      <Show
        when={props.isDaemonRunning || props.qrCodeBase64}
        fallback={
          <div class="py-3 px-2 space-y-3 w-full flex flex-col items-center">
            <div
              class="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shadow-inner"
              style={{
                'background-color': 'rgba(18, 183, 245, 0.1)',
                color: brandColor(),
              }}
            >
              <span class="i-carbon-application-web" />
            </div>

            <div class="space-y-1 max-w-xs">
              <div class="font-bold text-[var(--text-primary)] text-sm">
                零配置一键启动内置 QQ 驱动
              </div>
              <div class="text-[11px] text-[var(--text-muted)] leading-relaxed">
                电脑已登录 QQ 可通过 NapCat 插件直连；或直接点击【免扫码仿真体验】一秒测试。
              </div>
            </div>

            <div class="flex items-center gap-2 pt-1">
              <Button
                variant="primary"
                disabled={props.isStartingDaemon}
                onClick={props.onStartDaemon}
                style={{
                  'background-color': brandColor(),
                  'border-color': brandColor(),
                  color: '#ffffff',
                }}
                class="px-4 py-2 font-bold shadow-sm flex items-center gap-1.5 text-xs rounded-xl"
              >
                <span class={props.isStartingDaemon ? 'i-carbon-circle-dash animate-spin' : 'i-carbon-play-filled'} />
                <span>{props.isStartingDaemon ? '正在拉起...' : '启动内置驱动'}</span>
              </Button>

              <Show when={props.onSwitchToMock}>
                <button
                  type="button"
                  onClick={props.onSwitchToMock}
                  class="px-3.5 py-2 font-bold rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] hover:bg-[var(--bg-secondary)] text-[var(--text-primary)] cursor-pointer text-xs transition-all flex items-center gap-1.5 shadow-sm"
                >
                  <span class="i-carbon-flash text-[#12B7F5]" />
                  <span>免扫码仿真接入</span>
                </button>
              </Show>
            </div>
          </div>
        }
      >
        {/* 二维码展示态 */}
        <div class="flex flex-col items-center space-y-2.5 py-1">
          <div class="relative p-2 bg-white rounded-2xl shadow-sm border border-[var(--border-subtle)] group">
            <Show
              when={props.qrCodeBase64}
              fallback={
                <div class="w-40 h-40 flex flex-col items-center justify-center text-[var(--text-muted)] space-y-1.5 bg-zinc-50 rounded-xl p-2 text-center">
                  <span class="w-6 h-6 rounded-full border-2 border-t-transparent animate-spin shrink-0" style={{ 'border-color': `${brandColor()} transparent transparent transparent` }} />
                  <span class="text-[11px] font-bold text-[var(--text-primary)]">正在检测扫码通道...</span>
                  <span class="text-[10px] text-[var(--text-muted)] leading-tight">若无二维码可切换免扫码体验</span>
                  <Show when={props.onSwitchToMock}>
                    <button
                      type="button"
                      onClick={props.onSwitchToMock}
                      class="mt-1 px-2.5 py-1 rounded-lg bg-[rgba(18,183,245,0.1)] hover:bg-[rgba(18,183,245,0.2)] text-[#12B7F5] font-bold text-[10px] cursor-pointer border border-[rgba(18,183,245,0.2)] transition-all"
                    >
                      免扫码一键接入
                    </button>
                  </Show>
                </div>
              }
            >
              <img
                src={props.qrCodeBase64!}
                alt="QQ Login QR"
                class="w-40 h-40 object-contain rounded-xl"
              />
            </Show>

            {/* 刷新遮罩 */}
            <Show when={props.onRefreshQr}>
              <button
                type="button"
                onClick={props.onRefreshQr}
                title="刷新二维码"
                class="absolute bottom-3 right-3 w-7 h-7 rounded-lg bg-[rgba(0,0,0,0.6)] hover:bg-[rgba(0,0,0,0.8)] text-white flex items-center justify-center cursor-pointer border-none shadow transition-all opacity-80 hover:opacity-100"
              >
                <span class="i-carbon-renew text-xs" />
              </button>
            </Show>
          </div>

          <div class="space-y-1">
            <div class="font-bold text-[var(--text-primary)] text-xs flex items-center justify-center gap-1">
              <span class="i-carbon-qr-code text-sm" style={{ color: brandColor() }} />
              <span>请使用手机 QQ 扫描上方二维码授权</span>
            </div>
            <div class="text-[11px] text-[var(--text-muted)]">
              确认登录后，系统将自动抓取账号身份并同步通讯录
            </div>
          </div>

          {/* 驱动状态小标签 */}
          <div class="flex items-center gap-2 pt-1 text-[10px] text-[var(--text-muted)]">
            <span class="flex items-center gap-1 font-mono">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>内置驱动托管中 {props.daemonPid ? `(PID: ${props.daemonPid})` : ''}</span>
            </span>
            <Show when={props.onStopDaemon}>
              <span>•</span>
              <button
                type="button"
                onClick={props.onStopDaemon}
                class="text-rose-500 hover:underline cursor-pointer bg-transparent border-none p-0 text-[10px]"
              >
                停止守护
              </button>
            </Show>
          </div>
        </div>
      </Show>
    </div>
  );
};
