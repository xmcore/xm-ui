/**
 * 移动控制端 · 扫码填连接码
 */
import { Show } from 'solid-js'
import { Dialog, Button } from '../../index'
import { useMobile } from '@xmcore/utils'
import { useMobileQrScan } from './useMobileQrScan'

export interface RemoteMobileQrScanDialogProps {
  open: boolean
  onClose: () => void
  onRawCode: (raw: string) => void
}

export function RemoteMobileQrScanDialog(props: RemoteMobileQrScanDialogProps) {
  const mobile = useMobile()
  let videoEl: HTMLVideoElement | undefined

  const { cameraError, scanning } = useMobileQrScan({
    open: () => props.open,
    videoRef: () => videoEl,
    onDetected: (raw) => {
      props.onRawCode(raw)
      props.onClose()
    },
  })

  return (
    <Dialog
      open={props.open}
      onClose={props.onClose}
      hideHeader={mobile()}
      title={mobile() ? undefined : '扫码连接'}
      width={mobile() ? '100%' : '400px'}
      footer={
        <div class="flex justify-end w-full">
          <Button size="sm" variant="outline" onClick={props.onClose}>
            关闭
          </Button>
        </div>
      }
    >
      <div class="flex flex-col items-center gap-3 py-1">
        <p class="text-xs text-slate-500 m-0 text-center leading-relaxed">
          对准 Windows 星控上的邀请码二维码，或局域网直连码
        </p>
        <div class="relative w-full max-w-[280px] aspect-[4/3] rounded-xl overflow-hidden bg-slate-900 border border-slate-200">
          <video
            ref={videoEl}
            class="w-full h-full object-cover"
            playsinline
            muted
          />
          <Show when={scanning()}>
            <div class="absolute left-3 right-3 top-1/2 h-0.5 bg-[var(--brand)] opacity-80 pointer-events-none" />
          </Show>
        </div>
        <Show when={cameraError()}>
          <p class="text-xs text-red-600 m-0 text-center">{cameraError()}</p>
        </Show>
      </div>
    </Dialog>
  )
}