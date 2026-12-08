import { createSignal, createEffect } from '../../utils/solidCompat'
import { Dialog } from '../Dialog'
import { Input } from '../Input'
import { PasswordInput } from '../PasswordInput'

export interface LanShareAuthDialogProps {
  open: boolean
  target: string
  loading?: boolean
  error?: string
  onClose: () => void
  onSubmit: (username: string, password: string) => void | Promise<void>
}

export function LanShareAuthDialog(props: LanShareAuthDialogProps) {
  const [username, setUsername] = createSignal('')
  const [password, setPassword] = createSignal('')

  createEffect(
    () => props.open,
    (isOpen) => {
      if (isOpen) {
        setUsername('')
        setPassword('')
      }
    },
  )

  const handleOk = () => {
    void props.onSubmit(username().trim() || 'guest', password())
  }

  return (
    <Dialog
      open={props.open}
      onClose={props.onClose}
      title="连接网络共享"
      width="440px"
      okText="连接"
      cancelText="取消"
      okLoading={props.loading}
      onOk={handleOk}
    >
      <div class="flex flex-col gap-3">
        <div class="px-3 py-2 rounded-lg bg-[var(--bg-hover)] border border-[var(--border)] text-xs text-[var(--text-secondary)] font-mono break-all">
          {props.target}
        </div>
        <div class="flex flex-col gap-1">
          <span class="text-xs font-medium text-[var(--text-primary)]">用户名</span>
          <Input
            size="sm"
            value={username()}
            onInput={(e) => setUsername(e.currentTarget.value)}
            placeholder="例如 administrator 或 guest"
            prefixIcon="i-carbon-user"
          />
        </div>
        <div class="flex flex-col gap-1">
          <span class="text-xs font-medium text-[var(--text-primary)]">密码</span>
          <PasswordInput
            size="sm"
            value={password()}
            onInput={(e) => setPassword(e.currentTarget.value)}
            placeholder="无密码可留空"
            prefixIcon="i-carbon-password"
          />
        </div>
        {props.error ? (
          <div class="text-xs text-red-500">{props.error}</div>
        ) : null}
      </div>
    </Dialog>
  )
}

export interface LanShareAddHostDialogProps {
  open: boolean
  loading?: boolean
  error?: string
  onClose: () => void
  onSubmit: (target: string, username: string, password: string) => void | Promise<void>
}

export function LanShareAddHostDialog(props: LanShareAddHostDialogProps) {
  const [target, setTarget] = createSignal('')
  const [username, setUsername] = createSignal('')
  const [password, setPassword] = createSignal('')

  createEffect(
    () => props.open,
    (isOpen) => {
      if (isOpen) {
        setTarget('')
        setUsername('')
        setPassword('')
      }
    },
  )

  const handleOk = () => {
    const val = target().trim()
    if (!val) return
    void props.onSubmit(val, username().trim(), password())
  }

  return (
    <Dialog
      open={props.open}
      onClose={props.onClose}
      title="添加局域网共享主机"
      width="460px"
      okText="扫描并添加"
      cancelText="取消"
      okLoading={props.loading}
      onOk={handleOk}
    >
      <div class="flex flex-col gap-3">
        <div class="flex flex-col gap-1">
          <span class="text-xs font-medium text-[var(--text-primary)]">主机 IP 或共享路径</span>
          <Input
            size="sm"
            value={target()}
            onInput={(e) => setTarget(e.currentTarget.value)}
            placeholder="例如 192.168.1.10 或 \\NAS\Movies"
            prefixIcon="i-carbon-server-dns"
          />
        </div>
        <div class="grid grid-cols-2 gap-2.5">
          <div class="flex flex-col gap-1">
            <span class="text-xs font-medium text-[var(--text-primary)]">用户名（可选）</span>
            <Input
              size="sm"
              value={username()}
              onInput={(e) => setUsername(e.currentTarget.value)}
              placeholder="匿名可留空"
            />
          </div>
          <div class="flex flex-col gap-1">
            <span class="text-xs font-medium text-[var(--text-primary)]">密码（可选）</span>
            <PasswordInput
              size="sm"
              value={password()}
              onInput={(e) => setPassword(e.currentTarget.value)}
              placeholder="无密码可留空"
            />
          </div>
        </div>
        {props.error ? (
          <div class="text-xs text-red-500">{props.error}</div>
        ) : null}
      </div>
    </Dialog>
  )
}
