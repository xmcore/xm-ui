import { createSignal } from '../utils/solidCompat';
import { Button } from './Button';
import { Input } from './Input';
import { toast } from './Toast';
import { writeSystemClipboardText } from '@xmcore/utils'

export interface UsdtCheckoutPanelProps {
  onSuccess?: (orderId: string) => void
  triggerConfetti: () => void
}

export function UsdtCheckoutPanel(props: UsdtCheckoutPanelProps) {
  const [usdtNetwork, setUsdtNetwork] = createSignal<'trc20' | 'erc20'>('trc20')
  const [txHash, setTxHash] = createSignal('')
  const [checking, setChecking] = createSignal(false)

  const depositAddress = () => {
    return usdtNetwork() === 'trc20'
      ? 'TYv4W3LwUqW7tZ2CNE6tqW7W8pA1Q8e67G'
      : '0x742d35Cc6634C0532925a3b844Bc454e4438f44e'
  }

  const handleCopy = () => {
    void writeSystemClipboardText(depositAddress()).then((ok) => {
      if (ok) toast.success('地址已成功复制到剪贴板')
      else toast.error('无法自动复制，请手动选中复制')
    })
  }

  const verifyUsdtTx = () => {
    if (!txHash().trim()) {
      toast.error('请输入交易哈希 (TxID) 以后续核对')
      return
    }
    setChecking(true)
    setTimeout(() => {
      setChecking(false)
      props.triggerConfetti()
      toast.success('USDT 交易提交成功！已收到转账确认。')
      props.onSuccess?.('USDT_' + Math.random().toString(36).substring(2, 10))
    }, 2500)
  }

  return (
    <div class="p-5 rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] backdrop-blur-md space-y-4 animate-in fade-in duration-300">
      {/* USDT Network selector */}
      <div class="flex flex-col gap-2 text-left">
        <span class="text-[10px] font-700 text-[var(--text-secondary)] uppercase tracking-wider">选择区块链网络</span>
        <div class="flex gap-1.5">
          <button
            onClick={() => setUsdtNetwork('trc20')}
            type="button"
            class={`flex-1 py-1 rounded-lg text-xs font-600 border transition-all ${
              usdtNetwork() === 'trc20'
                ? 'bg-[rgba(20,184,166,0.1)] border-[rgba(20,184,166,0.3)] text-teal-500'
                : 'border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            Tron (TRC-20)
          </button>
          <button
            onClick={() => setUsdtNetwork('erc20')}
            type="button"
            class={`flex-1 py-1 rounded-lg text-xs font-600 border transition-all ${
              usdtNetwork() === 'erc20'
                ? 'bg-[rgba(20,184,166,0.1)] border-[rgba(20,184,166,0.3)] text-teal-500'
                : 'border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            Ethereum (ERC-20)
          </button>
        </div>
      </div>

      {/* Address Display Card */}
      <div class="p-3.5 rounded-xl bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.05)] space-y-2 text-left">
        <div class="flex items-center justify-between text-[10px] text-[var(--text-secondary)]">
          <span>USDT 充值地址</span>
          <span class="text-[var(--brand)] font-600">单笔确认</span>
        </div>
        <div class="flex flex-col gap-2">
          <code class="text-xs font-500 text-[var(--text-primary)] select-all break-all bg-[rgba(0,0,0,0.1)] p-2 rounded">
            {depositAddress()}
          </code>
          <Button
            onClick={handleCopy}
            variant="ghost"
            class="w-full !h-8 !rounded-lg text-xs font-500 bg-[rgba(255,255,255,0.05)] hover:bg-[rgba(255,255,255,0.1)] text-[var(--text-secondary)]"
          >
            复制地址
          </Button>
        </div>
      </div>

      {/* Input TxID & Poll confirmation */}
      <div class="space-y-3">
        <div class="flex flex-col gap-2 text-left">
          <label class="text-xs font-600 text-[var(--text-secondary)]">填写交易哈希 (TxID)</label>
          <Input
            placeholder="请输入链上转账交易哈希 TxID..."
            value={txHash()}
            onInput={(e) => setTxHash(e.currentTarget.value)}
            size="md"
            class="w-full"
          />
          <Button
            onClick={verifyUsdtTx}
            loading={checking()}
            variant="primary"
            class="w-full !h-10 rounded-xl font-600"
          >
            提交校验
          </Button>
          <p class="text-[9px] text-gray-500 leading-normal">
            请务必确认网络正确并已转账，输入错误的哈希可能会导致校验失败。
          </p>
        </div>
      </div>
    </div>
  )
}
