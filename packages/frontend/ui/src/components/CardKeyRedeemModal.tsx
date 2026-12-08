import { createSignal, createMemo, Show, onSettled } from '../utils/solidCompat';
import { Dialog } from './Dialog';
import { Button } from './Button';
import { toast } from './Toast';
import { getDeviceHwid, readSystemClipboardText, writeSystemClipboardText } from '@xmcore/utils';

export interface CardKeyRedeemModalProps {
  open: boolean;
  onClose: () => void;
  productCode?: string;
  onSuccess?: (validityDays: number, data: any) => void;
  title?: string;
  apiBase?: string;
}

/**
 * CardKeyRedeemModal — 星码行空全生态通用卡密兑换/激活模态框
 * 
 * 适用于全生态所有产品（某内部产品, 某内部产品, 某内部产品, 某内部产品 等）
 * 支持：一键复制硬件指纹 HWID、卡密云端核销、防伪验签、特权即时生效
 */
export function CardKeyRedeemModal(props: CardKeyRedeemModalProps) {
  const [cardKey, setCardKey] = createSignal('');
  const [loading, setLoading] = createSignal(false);
  const [copiedHwid, setCopiedHwid] = createSignal(false);
  const [hwid, setHwid] = createSignal('');

  onSettled(() => {
    try {
      setHwid(getDeviceHwid());
    } catch {
      setHwid('XM-HWID-DEVICE-01');
    }
  });

  const handleCopyHwid = () => {
    if (hwid()) {
      writeSystemClipboardText(hwid());
      setCopiedHwid(true);
      toast.success('已复制本机硬件指纹');
      setTimeout(() => setCopiedHwid(false), 2000);
    }
  };

  const handleRedeem = async () => {
    const key = cardKey().trim().toUpperCase();
    if (!key) {
      toast.error('请输入授权卡密 / 激活码');
      return;
    }

    setLoading(true);
    try {
      const base = props.apiBase || (typeof window !== 'undefined' && (window as any).__XM_API_BASE__) || 'https://xmcore.top';
      const token = typeof localStorage !== 'undefined' ? (localStorage.getItem('xm_access_token') || localStorage.getItem('token')) : '';

      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const res = await fetch(`${base}/api/license/activate`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          card_key: key,
          machine_code: hwid(),
          product_code: props.productCode || 'xm-core',
        }),
      });

      const json = await res.json();
      if (json && (json.success || json.code === 0)) {
        const days = json.data?.validity_days || 30;
        toast.success(`🎉 激活成功！已增加 ${days >= 3650 ? '永久' : `${days}天`} 特权时长`);
        props.onSuccess?.(days, json.data);
        setCardKey('');
        props.onClose();
      } else {
        toast.error(json?.error || json?.msg || '卡密无效、已过期或已被其他设备绑定');
      }
    } catch (e: any) {
      toast.error('网络请求失败，请检查网络或稍后重试: ' + (e?.message || ''));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={props.open}
      title={props.title || "商业授权卡密 / 激活码兑换"}
      onClose={props.onClose}
      width="28rem"
      hideFooter={true}
    >
      <div class="py-1 flex flex-col gap-4 text-xs">
        {/* 设备硬件指纹展示 */}
        <div class="bg-[var(--bg-elevated)] border border-[var(--border)] rounded-xl p-3 flex flex-col gap-1.5">
          <div class="flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
            <span class="flex items-center gap-1 font-medium">
              <span class="i-carbon-fingerprint-recognition text-sm text-[var(--brand)]" />
              本机硬件指纹 (HWID)
            </span>
            <button
              type="button"
              class="text-[var(--brand)] hover:underline cursor-pointer text-[11px] font-medium"
              onClick={handleCopyHwid}
            >
              {copiedHwid() ? '✓ 已复制' : '复制指纹'}
            </button>
          </div>
          <div class="font-mono text-xs font-semibold text-[var(--text-primary)] tracking-wider truncate select-all">
            {hwid() || '正在采集硬件指纹...'}
          </div>
        </div>

        {/* 卡密输入区域 */}
        <div>
          <label class="font-medium text-[var(--text-secondary)] mb-1.5 block">
            输入 16~32 位卡密序列号
          </label>
          <div class="relative">
            <input
              type="text"
              placeholder="XM-XXXX-XXXX-XXXX-XXXX"
              class="w-full h-10 px-3.5 pr-20 text-xs font-mono bg-[var(--bg-elevated)] border border-[var(--border)] rounded-lg text-[var(--text-primary)] outline-none focus:border-[var(--brand)] transition-colors uppercase"
              value={cardKey()}
              onInput={(e) => setCardKey(e.currentTarget.value.toUpperCase())}
              onKeyDown={(e) => e.key === 'Enter' && handleRedeem()}
            />
            <button
              type="button"
              class="absolute right-2 top-1/2 -translate-y-1/2 px-2 py-1 text-[11px] text-[var(--text-muted)] hover:text-[var(--brand)] rounded bg-[var(--bg-card)] border border-[var(--border)] transition-colors"
              onClick={async () => {
                
                  const clipText = await readSystemClipboardText();
                  if (clipText) setCardKey(clipText.trim().toUpperCase());
                
              }}
            >
              粘贴
            </button>
          </div>
        </div>

        {/* 操作按钮 */}
        <div class="pt-2 flex gap-2.5">
          <Button
            variant="secondary"
            size="sm"
            class="flex-1 !h-9"
            onClick={props.onClose}
            disabled={loading()}
          >
            取消
          </Button>
          <Button
            variant="primary"
            size="sm"
            class="flex-1 !h-9 font-semibold"
            onClick={handleRedeem}
            loading={loading()}
          >
            立即验证并激活
          </Button>
        </div>

        {/* 底部保障提示 */}
        <div class="text-[11px] text-[var(--text-muted)] text-center pt-1 border-t border-[var(--border)] flex items-center justify-center gap-1">
          <span class="i-carbon-security text-xs text-emerald-500" />
          <span>一机一码加密绑定 · 云端实时核销 · 密码学防伪校验</span>
        </div>
      </div>
    </Dialog>
  );
}
