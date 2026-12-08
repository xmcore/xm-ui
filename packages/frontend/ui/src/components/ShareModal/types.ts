export interface ShareModalProps {
  /** 弹窗是否开启 */
  open: boolean;
  /** 关闭回调 */
  onClose: () => void;
  /** 弹窗标题 (默认: 资源公开分享与协同) */
  title?: string;
  /** 分享落地页完整 URL */
  shareUrl: string;
  /** 分享资源展示标题 */
  shareTitle: string;
  /** 分享补充描述或副标题 */
  shareDesc?: string;
  /** 分享封面图或缩略图 DataURL */
  coverUrl?: string;
  /** 归属产品 slug (如: xm-pack, 某产品) */
  productKey?: string;
  /** 强调色 (如: #d97706) */
  brandColor?: string;
  /** 是否启用访问密码 */
  hasPassword?: boolean;
  /** 默认访问密码 */
  password?: string;
  /** 有效天数 (1, 7, 30 或 0 代表永久) */
  validDays?: number;
  /** 密码或时效变更回调 */
  onChangeOptions?: (opts: { password?: string; validDays?: number }) => void;
}
