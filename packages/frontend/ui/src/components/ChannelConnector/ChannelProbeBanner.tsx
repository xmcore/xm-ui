import { Component, Show } from 'solid-js';
import { Button } from '../Button';

export interface ChannelProbeInfo {
  reachable: boolean;
  endpoint: string;
  logged_in: boolean;
  user_id?: string;
  nickname?: string;
  avatar?: string;
  app_name?: string;
  app_version?: string;
  message: string;
  qq_process_detected?: boolean;
}

export interface ChannelProbeBannerProps {
  platform: 'qq' | 'wechat' | 'whatsapp';
  isProbing: boolean;
  probeResult: ChannelProbeInfo | null;
  onRefreshProbe: () => void;
  onAutoConnect: () => void;
  isConnecting?: boolean;
}

export const ChannelProbeBanner: Component<ChannelProbeBannerProps> = (props) => {
  const brandColor = () => {
    switch (props.platform) {
      case 'qq': return '#12B7F5';
      case 'whatsapp': return '#25D366';
      default: return '#07C160';
    }
  };

  return (
    <div
      class="w-full rounded-2xl border transition-all px-3.5 bg-[var(--bg-secondary)] border-[var(--border-subtle)] text-xs h-[72px] min-h-[72px] max-h-[72px] box-border flex items-center overflow-hidden shrink-0"
      style={{ height: '72px', 'min-height': '72px', 'max-height': '72px' }}
    >
      <Show
        when={props.probeResult}
        fallback={
          /* 初次未获取到任何结果时的扫描骨架：严格保持 72px 居中 */
          <div class="w-full flex items-center justify-between">
            <div class="flex items-center gap-2.5">
              <span
                class="w-4 h-4 rounded-full border-2 border-t-transparent animate-spin shrink-0"
                style={{ 'border-color': `${brandColor()} transparent transparent transparent` }}
              />
              <div class="space-y-0.5">
                <div class="font-bold text-[var(--text-primary)]">正在智能探测本地 OneBot 服务环境...</div>
                <div class="text-[11px] text-[var(--text-muted)]">自动扫描 3000 / 5700 默认端口与在线 QQ 实例</div>
              </div>
            </div>
            <span class="text-[11px] text-[var(--text-muted)] shrink-0">请稍候...</span>
          </div>
        }
      >
        <Show
          when={props.probeResult?.reachable && props.probeResult?.logged_in}
          fallback={
            /* 未连通分支：优先区分是否识别到本地官方 QQ NT 进程 */
            <div class="w-full flex items-center justify-between gap-3">
              <div class="flex items-center gap-2.5 min-w-0">
                <Show
                  when={props.probeResult?.qq_process_detected}
                  fallback={
                    <div class="w-8 h-8 rounded-xl bg-[rgba(245,158,11,0.1)] text-amber-500 flex items-center justify-center shrink-0">
                      <span class="i-carbon-radar text-base" />
                    </div>
                  }
                >
                  <div class="w-8 h-8 rounded-xl bg-[rgba(18,183,245,0.12)] text-[#12B7F5] flex items-center justify-center shrink-0">
                    <span class="i-ri-qq-fill text-lg" />
                  </div>
                </Show>

                <div class="min-w-0">
                  <div class="font-bold text-[var(--text-primary)] flex items-center gap-1.5">
                    <Show
                      when={props.probeResult?.qq_process_detected}
                      fallback={
                        <>
                          <span class="truncate">未探测到本地已就绪的 OneBot 客户端</span>
                          <span class="text-[10px] px-1.5 py-0.2 rounded-full bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-muted)] font-mono shrink-0">
                            127.0.0.1:3000
                          </span>
                        </>
                      }
                    >
                      <span class="truncate">已识别到本机官方 QQ NT 正在运行</span>
                      <span class="text-[10px] px-1.5 py-0.2 rounded-full bg-[rgba(18,183,245,0.1)] text-[#12B7F5] font-bold border border-[rgba(18,183,245,0.2)] shrink-0">
                        待挂载驱动
                      </span>
                    </Show>
                  </div>
                  <div class="text-[11px] text-[var(--text-muted)] truncate mt-0.5">
                    <Show
                      when={props.probeResult?.qq_process_detected}
                      fallback="请点击下方【一键启动内置 QQ 驱动】或展开高级模式自定义端口"
                    >
                      尚未建立通信通道，请点击下方【一键启动内置 QQ 驱动】直接桥接接入
                    </Show>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={props.onRefreshProbe}
                title="重新探测本地服务"
                class="px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] hover:bg-[var(--bg-secondary)] text-[var(--text-primary)] font-bold text-[11px] shrink-0 cursor-pointer transition-all flex items-center gap-1"
              >
                <span class={`i-carbon-renew text-xs ${props.isProbing ? 'animate-spin text-[#12B7F5]' : ''}`} />
                <span>{props.isProbing ? '探测中' : '重新探测'}</span>
              </button>
            </div>
          }
        >
          {/* 探测成功且已登录：极速一键秒连卡片，严格锁定 72px 高度 */}
          <div class="w-full flex items-center justify-between gap-3">
            <div class="flex items-center gap-3 min-w-0">
              <div class="relative shrink-0">
                <img
                  src={props.probeResult?.avatar || `https://q1.qlogo.cn/g?b=qq&nk=${props.probeResult?.user_id}&s=640`}
                  alt="QQ Avatar"
                  class="w-10 h-10 rounded-xl object-cover border border-[var(--border-subtle)] shadow-sm bg-[var(--bg-card)]"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src =
                      'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24"><path fill="%2312B7F5" d="M12 2A10 10 0 1 0 22 12A10 10 0 0 0 12 2Zm0 18a8 8 0 1 1 8-8A8 8 0 0 1 12 20Z"/></svg>';
                  }}
                />
                <span class="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white dark:border-zinc-900" />
              </div>
              <div class="min-w-0">
                <div class="flex items-center gap-1.5">
                  <span class="font-bold text-[var(--text-primary)] truncate text-sm">
                    {props.probeResult?.nickname || 'QQ运营号'}
                  </span>
                  <span class="text-[10px] px-1.5 py-0.2 rounded-full bg-[rgba(16,185,129,0.1)] text-emerald-500 font-bold border border-[rgba(16,185,129,0.2)] shrink-0">
                    在线就绪
                  </span>
                </div>
                <div class="text-[11px] text-[var(--text-muted)] flex items-center gap-2 mt-0.5 font-mono truncate">
                  <span>QQ: {props.probeResult?.user_id}</span>
                  <span>•</span>
                  <span>{props.probeResult?.app_name || 'OneBot 11'}</span>
                </div>
              </div>
            </div>

            <Button
              variant="primary"
              disabled={props.isConnecting}
              onClick={props.onAutoConnect}
              style={{
                'background-color': brandColor(),
                'border-color': brandColor(),
                color: '#ffffff',
              }}
              class="shrink-0 px-3.5 py-2 font-bold shadow-sm flex items-center gap-1.5 text-xs"
            >
              <span class={props.isConnecting ? 'i-carbon-circle-dash animate-spin' : 'i-carbon-flash-filled'} />
              <span>{props.isConnecting ? '正在接入...' : '一键极速接入'}</span>
            </Button>
          </div>
        </Show>
      </Show>
    </div>
  );
};
