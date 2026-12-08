import { Component, createSignal, Show } from '../../utils/solidCompat';
import { Input } from '../Input';

export interface AdvancedChannelConfigProps {
  platform: 'qq' | 'wechat' | 'whatsapp';
  httpEndpoint: string;
  setHttpEndpoint: (val: string) => void;
  accessToken: string;
  setAccessToken: (val: string) => void;
  accountNumber: string;
  setAccountNumber: (val: string) => void;
  nickname: string;
  setNickname: (val: string) => void;
  isTesting: boolean;
  onTest: () => void;
  testResult: { success: boolean; msg: string } | null;
}

export const AdvancedChannelConfig: Component<AdvancedChannelConfigProps> = (props) => {
  const [isOpen, setIsOpen] = createSignal(false);

  const brandColor = () => {
    switch (props.platform) {
      case 'qq': return '#12B7F5';
      case 'whatsapp': return '#25D366';
      default: return '#07C160';
    }
  };

  return (
    <div class="w-full border border-[var(--border-subtle)] rounded-2xl bg-[var(--bg-card)] overflow-hidden transition-all text-xs">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen())}
        class="w-full px-4 py-2.5 flex items-center justify-between bg-transparent border-none cursor-pointer text-left hover:bg-[var(--bg-secondary)] transition-colors"
      >
        <div class="flex items-center gap-1.5 font-bold text-[var(--text-secondary)]">
          <span class="i-carbon-settings text-sm" />
          <span>高级专家模式 (自定义 OneBot 服务端与 Token)</span>
        </div>
        <div class="flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
          <span>{isOpen() ? '收起配置' : '展开自定义'}</span>
          <span
            class={`i-carbon-chevron-down transition-transform duration-200 text-xs ${
              isOpen() ? 'rotate-180' : ''
            }`}
          />
        </div>
      </button>

      <Show when={isOpen()}>
        <div class="p-4 pt-2 border-t border-[var(--border-subtle)] space-y-3 bg-[var(--bg-secondary)]/30">
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block font-bold text-[var(--text-primary)] mb-1">
                QQ 号码 <span class="text-rose-500">*</span>
              </label>
              <Input
                size="sm"
                placeholder="例如：382910382"
                value={props.accountNumber}
                onInput={(v) => props.setAccountNumber(String(v))}
                class="font-mono"
              />
            </div>

            <div>
              <label class="block font-bold text-[var(--text-primary)] mb-1">
                账号备注 / 运营昵称
              </label>
              <Input
                size="sm"
                placeholder="例如：售前客服、售后主号"
                value={props.nickname}
                onInput={(v) => props.setNickname(String(v))}
              />
            </div>
          </div>

          <div>
            <div class="flex items-center justify-between mb-1">
              <label class="font-bold text-[var(--text-primary)]">
                OneBot 11 HTTP 接口地址 <span class="text-rose-500">*</span>
              </label>
              <button
                type="button"
                disabled={props.isTesting}
                onClick={props.onTest}
                class="text-[11px] font-bold hover:underline cursor-pointer bg-transparent border-none p-0 flex items-center gap-0.5"
                style={{ color: brandColor() }}
              >
                <span class={props.isTesting ? 'i-carbon-circle-dash animate-spin' : 'i-carbon-wifi'} />
                <span>{props.isTesting ? '测试中...' : '测试连通性'}</span>
              </button>
            </div>
            <Input
              size="sm"
              placeholder="http://127.0.0.1:3000"
              value={props.httpEndpoint}
              onInput={(v) => props.setHttpEndpoint(String(v))}
              class="font-mono"
            />
          </div>

          <div>
            <label class="block font-bold text-[var(--text-primary)] mb-1">
              Access Token 访问令牌（可选）
            </label>
            <Input
              size="sm"
              type="password"
              placeholder="若 OneBot 服务端设置了安全密钥请输入"
              value={props.accessToken}
              onInput={(v) => props.setAccessToken(String(v))}
              class="font-mono"
            />
          </div>

          <Show when={props.testResult}>
            <div
              class={`p-2.5 rounded-xl border text-xs flex items-start gap-1.5 ${
                props.testResult!.success
                  ? 'bg-[rgba(16,185,129,0.1)] border-[rgba(16,185,129,0.3)] text-emerald-600'
                  : 'bg-[rgba(244,63,94,0.1)] border-[rgba(244,63,94,0.3)] text-rose-600'
              }`}
            >
              <span
                class={`text-sm shrink-0 ${
                  props.testResult!.success ? 'i-carbon-checkmark-filled' : 'i-carbon-warning-filled'
                }`}
              />
              <span class="break-all">{props.testResult!.msg}</span>
            </div>
          </Show>
        </div>
      </Show>
    </div>
  );
};
