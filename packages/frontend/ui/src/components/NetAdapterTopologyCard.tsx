import { For, Show } from '../utils/solidCompat';
import { Button } from './Button';
import { Tag } from './Tag';

export interface NetDiagnosticStepItem {
  /** 检查步骤名称 */
  step: string;
  /** 是否通过 */
  ok: boolean;
  /** 状态详情 */
  detail: string;
  /** 异常修复建议 */
  suggestion?: string | null;
}

export interface NetAdapterTopologyCardProps {
  /** 卡片标题 */
  title?: string;
  /** 整体链路是否健康 */
  overallOk: boolean;
  /** 上游源网卡名称（如 VPN/TUN 或物理网卡） */
  sourceAdapterName?: string | null;
  /** 目标热点虚拟网卡名称 */
  targetAdapterName?: string | null;
  /** ICS 共享是否已绑定 */
  icsBound?: boolean;
  /** 诊断步骤列表 */
  diagnostics?: NetDiagnosticStepItem[];
  /** 重新诊断中 */
  loading?: boolean;
  /** 点击刷新诊断 */
  onRefresh?: () => void;
  /** 一键绑定 ICS（通常在缺失绑定时显示） */
  onBindIcs?: () => void;
  class?: string;
}

export function NetAdapterTopologyCard(props: NetAdapterTopologyCardProps) {
  const diagnostics = () => props.diagnostics ?? [];

  return (
    <div class={['rounded-xl border border-gray-200 bg-white p-4 space-y-4', props.class]}>
      <div class="flex items-center justify-between gap-2 flex-wrap">
        <div class="flex items-center gap-2 min-w-0">
          <span class="i-carbon-network-3 text-base text-[var(--brand)] shrink-0" />
          <span class="text-sm font-semibold text-gray-900 truncate">
            {props.title ?? '网络共享拓扑与健康诊断'}
          </span>
        </div>
        <div class="flex items-center gap-2">
          <Tag size="sm" type={props.overallOk ? 'success' : 'warning'}>
            {props.overallOk ? '链路就绪' : '待完善配置'}
          </Tag>
          <Show when={props.onRefresh}>
            <Button
              size="sm"
              variant="outline"
              loading={props.loading}
              onClick={() => props.onRefresh?.()}
            >
              <span class="i-carbon-renew text-xs" />
              <span>刷新检测</span>
            </Button>
          </Show>
        </div>
      </div>

      {/* 三段式拓扑条 */}
      <div class="grid grid-cols-1 md:grid-cols-3 gap-2.5">
        <div class="rounded-lg border border-gray-200 bg-[#f9fafb] p-3 space-y-1">
          <div class="text-xs text-gray-500 flex items-center gap-1.5">
            <span class="i-carbon-vpn text-xs text-[var(--brand)]" />
            <span>上游出口网卡 (Public)</span>
          </div>
          <div class="text-xs font-semibold text-gray-900 truncate">
            {props.sourceAdapterName || '未检测到活跃源网卡'}
          </div>
        </div>

        <div class="rounded-lg border border-gray-200 bg-[#f9fafb] p-3 space-y-1">
          <div class="text-xs text-gray-500 flex items-center gap-1.5">
            <span class="i-carbon-connection-signal text-xs text-[var(--brand)]" />
            <span>ICS 共享路由</span>
          </div>
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs font-semibold text-gray-900">
              {props.icsBound ? '已绑定转发' : '未绑定共享'}
            </span>
            <Show when={!props.icsBound && props.onBindIcs}>
              <Button size="sm" variant="primary" onClick={() => props.onBindIcs?.()}>
                一键绑定
              </Button>
            </Show>
          </div>
        </div>

        <div class="rounded-lg border border-gray-200 bg-[#f9fafb] p-3 space-y-1">
          <div class="text-xs text-gray-500 flex items-center gap-1.5">
            <span class="i-carbon-wifi text-xs text-[var(--brand)]" />
            <span>热点虚拟网卡 (Private)</span>
          </div>
          <div class="text-xs font-semibold text-gray-900 truncate">
            {props.targetAdapterName || '等待移动热点开启'}
          </div>
        </div>
      </div>

      {/* 逐项诊断列表 */}
      <Show when={diagnostics().length > 0}>
        <div class="space-y-2 border-t border-gray-100 pt-3">
          <For each={diagnostics()} keyed={false}>
            {(item) => (
              <div class="flex items-start gap-2.5 px-3 py-2 rounded-lg bg-[#f9fafb] border border-gray-100">
                <span
                  class={[
                    'text-sm mt-0.5 shrink-0',
                    item().ok
                      ? 'i-carbon-checkmark-filled text-emerald-600'
                      : 'i-carbon-warning-filled text-amber-500',
                  ]}
                />
                <div class="flex-1 min-w-0 space-y-0.5">
                  <div class="flex items-center justify-between gap-2 flex-wrap">
                    <span class="text-xs font-semibold text-gray-900">{item().step}</span>
                    <span class="text-xs text-gray-600">{item().detail}</span>
                  </div>
                  <Show when={!item().ok && item().suggestion}>
                    <div class="text-xs text-gray-500">{item().suggestion}</div>
                  </Show>
                </div>
              </div>
            )}
          </For>
        </div>
      </Show>
    </div>
  );
}
