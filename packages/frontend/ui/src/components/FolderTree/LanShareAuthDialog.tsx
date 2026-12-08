import { createEffect, createSignal, Show } from '../../utils/solidCompat'
import { invoke } from '@tauri-apps/api/core'
import { Dialog } from '../Dialog'
import { Input } from '../Input'
import { PasswordInput } from '../PasswordInput'
import { toast } from '../Toast'
import type { LanShareHost } from './types'

export interface LanShareAuthDialogProps {
  open: boolean
  mode: 'auth' | 'manual'
  targetHost?: LanShareHost | null
  onClose: () => void
  onConnected: (host: LanShareHost, directUnc?: string) => void
}

export function LanShareAuthDialog(props: LanShareAuthDialogProps) {
  const [uncInput, setUncInput] = createSignal('')
  const [username, setUsername] = createSignal('')
  const [password, setPassword] = createSignal('')
  const [loading, setLoading] = createSignal(false)
  const [errorMsg, setErrorMsg] = createSignal('')

  createEffect(
    () => [props.open, props.mode, props.targetHost?.host] as const,
    ([open, mode, host]) => {
      if (!open) return
      setUncInput(mode === 'auth' && host ? `\\\\${host}` : '')
      setUsername('')
      setPassword('')
      setErrorMsg('')
      setLoading(false)
    },
  )

  const handleOk = async () => {
    const rawTarget = props.mode === 'auth'
      ? `\\\\${props.targetHost?.host || props.targetHost?.ip || ''}`
      : uncInput().trim()

    if (!rawTarget || rawTarget === '\\\\') {
      setErrorMsg('请输入有效的网络共享地址（例如 \\\\192.168.1.100 或 \\\\NAS\\Movies）')
      return
    }

    setLoading(true)
    setErrorMsg('')
    try {
      const normalized = rawTarget.replace(/\//g, '\\').replace(/^\\+/, '\\\\')
      const user = username().trim()
      const pass = password()

      let hostResult: LanShareHost
      if (props.mode === 'manual' && !user && !pass) {
        // 先尝试免密枚举，若提示需要鉴权则保留弹窗让用户补填账号密码
        const cleanHost = normalized.replace(/^\\+/, '').split('\\')[0]
        const enumerated = await invoke<LanShareHost>('list_host_shares', { host: cleanHost })
        if (enumerated.requiresAuth) {
          setErrorMsg('该设备需要凭据访问，请输入用户名和密码后重试')
          setLoading(false)
          return
        }
        hostResult = enumerated
      } else {
        hostResult = await invoke<LanShareHost>('connect_lan_share', {
          uncOrHost: normalized,
          username: user,
          password: pass,
        })
      }

      toast.success(`已连接 ${hostResult.displayName}`)
      const isDirectShare = normalized.replace(/^\\+/, '').includes('\\')
      props.onConnected(hostResult, isDirectShare ? normalized : undefined)
      props.onClose()
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e || '连接网络共享失败')
      setErrorMsg(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog
      open={props.open}
      onClose={props.onClose}
      width="440px"
      title={props.mode === 'auth' ? `连接网络设备 · ${props.targetHost?.displayName || ''}` : '添加局域网共享路径'}
      okText="连接"
      cancelText="取消"
      okLoading={loading()}
      onOk={handleOk}
    >
      <div class="flex flex-col gap-3">
        <Show when={props.mode === 'manual'}>
          <Input
            size="sm"
            label="网络共享地址 (UNC)"
            placeholder="例如 \\192.168.1.50 或 \\NAS\Movies"
            value={uncInput()}
            onInput={(e) => setUncInput(e.currentTarget.value)}
          />
        </Show>

        <Input
          size="sm"
          label={props.mode === 'manual' ? '用户名（免密访问可留空）' : '用户名'}
          placeholder="例如 admin 或 guest"
          value={username()}
          onInput={(e) => setUsername(e.currentTarget.value)}
        />

        <PasswordInput
          size="sm"
          label={props.mode === 'manual' ? '密码（免密访问可留空）' : '密码'}
          placeholder="请输入共享访问密码"
          value={password()}
          onInput={(e) => setPassword(e.currentTarget.value)}
        />

        <Show when={errorMsg()}>
          <div class="text-xs text-red-600 bg-red-50 border border-red-200 rounded-md px-2.5 py-1.5">
            {errorMsg()}
          </div>
        </Show>
      </div>
    </Dialog>
  )
}
