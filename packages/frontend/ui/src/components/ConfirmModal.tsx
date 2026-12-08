import { createSignal, onCleanup, JSX, Show } from '../utils/solidCompat';
import { Dialog } from './Dialog';
import { Button } from './Button';
import { Popconfirm } from './Popconfirm';
/**
 * ConfirmModal — 通用二次确认弹窗
 */

export interface ConfirmModalProps {
  open?: boolean;
  onClose?: () => void;
  onConfirm?: () => void | Promise<void>;
  title?: string;
  description?: string;
  confirmText?: string;
  cancelText?: string;
  type?: 'warning' | 'danger' | 'info' | 'success';
  loading?: boolean;
  width?: string;
  children?: JSX.Element;
  /** 确认按钮点击时的二次气泡确认（Popconfirm） */
  confirmPopconfirm?: {
    title: string | JSX.Element;
    description?: string | JSX.Element;
    okText?: string;
    okVariant?: 'primary' | 'danger' | 'warning';
  };
  zIndexKey?: string;
  zIndex?: number;
  /** 是否启用全局高阶通透毛玻璃视觉样式（包含 PC 桌面端与 H5 端） */
  glass?: boolean;
}

export interface ImperativeModalConfig {
  title: string;
  description?: string;
  content?: JSX.Element;
  children?: JSX.Element;
  confirmText?: string;
  cancelText?: string;
  okText?: string;
  onConfirm?: () => void | Promise<void>;
  onClose?: () => void;
  onOk?: () => void | Promise<void>;
  onCancel?: () => void;
  showCancel?: boolean;
  showConfirm?: boolean;
  type?: 'warning' | 'danger' | 'info' | 'success';
  width?: string;
  loading?: boolean;
  confirmPopconfirm?: {
    title: string | JSX.Element;
    description?: string | JSX.Element;
    okText?: string;
    okVariant?: 'primary' | 'danger' | 'warning';
  };
  zIndexKey?: string;
  zIndex?: number;
  /** 是否启用全局高阶通透毛玻璃视觉样式（包含 PC 桌面端与 H5 端） */
  glass?: boolean;
}

export interface ConfirmModalType {
  (props: ConfirmModalProps): JSX.Element;
  show(config: ImperativeModalConfig): void;
  close(): void;
}

const [globalOpen, setGlobalOpen] = createSignal(false);
const [globalConfig, setGlobalConfig] = createSignal<ImperativeModalConfig>({
  title: '',
});

const TYPE_CONFIG = {
  warning: { icon: 'i-carbon-warning', color: 'text-[var(--warning)]', bg: 'bg-[var(--warning-bg)]' },
  danger: { icon: 'i-carbon-error', color: 'text-[var(--danger)]', bg: 'bg-[var(--danger-bg)]' },
  info: { icon: 'i-carbon-information', color: 'text-[var(--info)]', bg: 'bg-[var(--info-bg)]' },
  success: { icon: 'i-carbon-checkmark', color: 'text-[var(--success)]', bg: 'bg-[var(--success-bg)]' },
};

export const ConfirmModal: ConfirmModalType = (props: ConfirmModalProps) => {
  const [isMobile, setIsMobile] = createSignal(
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 768px)').matches : false
  );
  if (typeof window !== 'undefined') {
    const mq = window.matchMedia('(max-width: 768px)');
    const listener = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mq.addEventListener('change', listener);
    onCleanup(() => mq.removeEventListener('change', listener));
  }

  const isOpen = () => props.open !== undefined ? props.open : globalOpen();
  const title = () => props.title !== undefined ? props.title : globalConfig().title;
  const description = () => props.description !== undefined ? props.description : globalConfig().description;
  const children = () => props.children !== undefined ? props.children : (globalConfig().content || globalConfig().children);
  const confirmText = () => props.confirmText !== undefined ? props.confirmText : (globalConfig().confirmText || globalConfig().okText);
  const cancelText = () => props.cancelText !== undefined ? props.cancelText : globalConfig().cancelText;
  const type = () => props.type !== undefined ? props.type : globalConfig().type;
  const config = () => TYPE_CONFIG[type() || 'warning'] || TYPE_CONFIG.warning;
  const width = () => props.width !== undefined ? props.width : globalConfig().width;
  const loading = () => props.loading !== undefined ? props.loading : globalConfig().loading;
  const confirmPopconfirm = () => props.confirmPopconfirm !== undefined ? props.confirmPopconfirm : globalConfig().confirmPopconfirm;
  const zIndexKey = () => props.zIndexKey !== undefined ? props.zIndexKey : globalConfig().zIndexKey;
  const zIndex = () => props.zIndex !== undefined ? props.zIndex : globalConfig().zIndex;
  const glass = () => props.glass !== undefined ? props.glass : globalConfig().glass;

  const showCancel = () => {
    if (props.open !== undefined) return true;
    return globalConfig().showCancel !== false;
  };

  const showConfirm = () => {
    if (props.open !== undefined) return true;
    return globalConfig().showConfirm !== false;
  };

  const handleClose = () => {
    if (props.open !== undefined) {
      if (props.onClose) props.onClose();
    } else {
      if (globalConfig().onClose) globalConfig().onClose();
      if (globalConfig().onCancel) globalConfig().onCancel();
      setGlobalOpen(false);
    }
  };

  const handleConfirm = async () => {
    if (props.open !== undefined) {
      if (props.onConfirm) await props.onConfirm();
    } else {
      if (globalConfig().onConfirm) await globalConfig().onConfirm();
      if (globalConfig().onOk) await globalConfig().onOk();
      setGlobalOpen(false);
    }
  };

  const hasFooter = () => {
    if (!isMobile()) return true;
    return showCancel() || loading();
  };

  return (
    <Dialog
      open={isOpen()}
      onClose={handleClose}
      width={width() || '420px'}
      title={title()}
      zIndexKey={zIndexKey()}
      zIndex={zIndex()}
      glass={glass()}
      footer={
        hasFooter() ? (
          <>
            <Show when={showCancel()}>
              <Button
                variant="secondary"
                onClick={handleClose}
                class={isMobile() ? 'font-bold px-4' : 'font-bold px-6'}
                size={isMobile() ? 'sm' : 'md'}
              >
                {cancelText() || '取消'}
              </Button>
            </Show>
            <Show when={showConfirm()}>
              <Show
                when={confirmPopconfirm()}
                fallback={
                  <Button
                    variant={type() === 'danger' ? 'danger' : 'primary'}
                    loading={loading()}
                    onClick={handleConfirm}
                    class={isMobile() ? 'font-bold px-4' : 'font-bold px-6'}
                    size={isMobile() ? 'sm' : 'md'}
                  >
                    {confirmText() || '确定'}
                  </Button>
                }
              >
                {(cp) => (
                  <Popconfirm
                    title={cp().title}
                    description={cp().description}
                    okText={cp().okText || confirmText()}
                    okVariant={cp().okVariant || (type() === 'danger' ? 'danger' : 'primary')}
                    onConfirm={handleConfirm}
                    placement="top"
                  >
                    <Button
                      variant={type() === 'danger' ? 'danger' : 'primary'}
                      loading={loading()}
                      class={isMobile() ? 'font-bold px-4' : 'font-bold px-6'}
                      size={isMobile() ? 'sm' : 'md'}
                    >
                      {confirmText() || '确定'}
                    </Button>
                  </Popconfirm>
                )}
              </Show>
            </Show>
          </>
        ) : undefined
      }
    >
      <div class="flex flex-col items-center justify-center text-center gap-3 sm:gap-4">
        <Show 
          when={children()} 
          fallback={
            <>
              <div class={`w-14 h-14 sm:w-20 sm:h-20 rounded-full flex items-center justify-center text-2xl sm:text-4xl animate-bounce-in ${config().bg} ${config().color}`}>
                <div class={config().icon} />
              </div>
              <Show when={description()}>
                <div class="max-w-[280px] sm:max-w-[320px]">
                  <p class="text-sm sm:text-base text-[var(--text-secondary)] font-medium leading-relaxed">
                    {description()}
                  </p>
                </div>
              </Show>
            </>
          }
        >
          {children()}
        </Show>
      </div>
    </Dialog>
  );
};

ConfirmModal.show = (config: ImperativeModalConfig) => {
  setGlobalConfig(config);
  setGlobalOpen(true);
};

ConfirmModal.close = () => {
  setGlobalOpen(false);
};
