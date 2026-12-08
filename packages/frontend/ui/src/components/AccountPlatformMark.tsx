import { Show } from '../utils/solidCompat';

export type AccountPlatform = 'wechat' | 'qq' | 'whatsapp' | 'wecom' | 'xianyu' | string;

interface Spec {
  icon: string;
  color: string;
}

function specOf(platform?: string): Spec {
  switch ((platform || 'wechat').toLowerCase()) {
    case 'qq':
      return { icon: 'i-ri-qq-fill', color: 'text-[#12B7F5]' };
    case 'whatsapp':
    case 'wa':
      return { icon: 'i-ri-whatsapp-fill', color: 'text-[#25D366]' };
    case 'wecom':
      return { icon: 'i-tdesign-logo-wecom', color: '' };
    case 'xianyu':
    case 'goofish':
      return { icon: 'i-carbon-shopping-bag', color: 'text-[#D97706]' };
    default:
      return { icon: 'i-ri-wechat-fill', color: 'text-[#07C160]' };
  }
}

export interface AccountPlatformMarkProps {
  /** 账号平台标识 */
  platform?: AccountPlatform;
  /** 自定义样式类名 */
  class?: string;
}

/** 账号名称后的平台 Logo：个人微信 / 企业微信 / QQ / WhatsApp / 闲鱼 */
export function AccountPlatformMark(props: AccountPlatformMarkProps) {
  const spec = () => specOf(props.platform);
  return (
    <span
      class={`inline-flex items-center justify-center shrink-0 ${props.class || ''}`}
      title={props.platform || 'wechat'}
    >
      <Show when={spec().icon}>
        <span class={`${spec().icon} ${spec().color} w-3.5 h-3.5 text-sm`} />
      </Show>
    </span>
  );
}
