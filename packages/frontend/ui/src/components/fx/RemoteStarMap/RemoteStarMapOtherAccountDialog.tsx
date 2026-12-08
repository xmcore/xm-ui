/**
 * 其他账号连接：复制本机信息。同账号设备不走这条。
 */
import { Button } from '../../Button'
import { Dialog } from '../../Dialog'

export function RemoteStarMapOtherAccountDialog(props: {
  open: boolean
  onClose: () => void
  onCopy: () => void
}) {
  return (
    <Dialog
      open={props.open}
      onClose={props.onClose}
      title="连接其他账号"
      width="480px"
      footer={
        <div class="flex w-full justify-end gap-2">
          <Button size="sm" variant="outline" onClick={props.onClose}>
            关闭
          </Button>
          <Button size="sm" variant="primary" icon="i-carbon-copy" onClick={props.onCopy}>
            复制发给对方
          </Button>
        </div>
      }
    >
      <p class="text-xs text-slate-600 leading-relaxed">
        同一账号下的 Windows、手机和苹果在首页设备墙中直接打开。这里只把本机连接信息发给其他账号。
      </p>
    </Dialog>
  )
}
