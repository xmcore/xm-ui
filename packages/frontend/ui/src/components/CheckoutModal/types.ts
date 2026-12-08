import type { JSX } from '../../utils/solidCompat';

export interface CheckoutOrderInfo {
  name: string;
  desc?: string;
  /** 直接展示的金额文本（如 "29.00"）；未传时优先使用 priceFen / 100 */
  amountDisplay?: string;
  /** 金额（分） */
  priceFen?: number;
  /** 货币符号，默认 '￥' */
  currencySymbol?: string;
  /** 计费周期文案，如 '/ 月'、'/ 终身' */
  periodText?: string;
  /** 权益亮点列表 */
  features?: string[];
}

export interface CheckoutPlanOption {
  id: string;
  name: string;
  shortName?: string;
  amountDisplay?: string;
  priceFen?: number;
  periodText?: string;
  desc?: string;
  features?: string[];
  badge?: string;
}

export interface CheckoutPaymentMethod {
  id: string;
  label: string;
  icon?: string;
  badge?: string;
  /** 渠道类型：qr=二维码扫码, redirect=跳转支付, card=卡密兑换, custom=自定义插槽 */
  kind: 'qr' | 'redirect' | 'card' | 'custom';
  description?: string;
  /** kind='qr' 时直接通过 @xmcore/ui QRCode 渲染的内容（如支付链接） */
  qrValue?: string;
  /** kind='qr' 时也可直接传入二维码图片 URL */
  qrImageUrl?: string;
  /** kind='card' 时的输入框占位符 */
  cardPlaceholder?: string;
  /** kind='custom' 时的自定义渲染插槽 */
  renderContent?: () => JSX.Element;
}

export interface CheckoutModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  width?: number | string;
  order: CheckoutOrderInfo;
  planOptions?: CheckoutPlanOption[];
  selectedPlanId?: string;
  onSelectPlan?: (plan: CheckoutPlanOption) => void;
  methods?: CheckoutPaymentMethod[];
  activeMethodId?: string;
  onMethodChange?: (methodId: string) => void;
  loading?: boolean;
  payButtonText?: string;
  onPay?: (payload: { methodId: string; planId?: string }) => void | Promise<void>;
  onRedeemCard?: (code: string) => void | Promise<void>;
  extraHeader?: JSX.Element;
  extraFooter?: JSX.Element;
  footer?: JSX.Element;
}

export const DEFAULT_CHECKOUT_METHODS: CheckoutPaymentMethod[] = [
  {
    id: 'alipay',
    label: '支付宝',
    icon: 'i-ri-alipay-fill',
    kind: 'redirect',
    description: '支持电脑端扫码或唤起支付宝客户端即时完成付款。',
  },
  {
    id: 'wechat',
    label: '微信支付',
    icon: 'i-ri-wechat-pay-fill',
    kind: 'qr',
    description: '请使用微信扫一扫下方二维码完成支付。',
  },
  {
    id: 'card',
    label: '卡密兑换',
    icon: 'i-carbon-ticket',
    kind: 'card',
    description: '输入已获取的授权卡密或兑换码，核销后立即生效。',
    cardPlaceholder: '请输入兑换码或卡密',
  },
];

export function formatCheckoutAmount(amountDisplay?: string, priceFen?: number): string {
  if (amountDisplay !== undefined) return amountDisplay;
  if (typeof priceFen === 'number') return (priceFen / 100).toFixed(2);
  return '0.00';
}
