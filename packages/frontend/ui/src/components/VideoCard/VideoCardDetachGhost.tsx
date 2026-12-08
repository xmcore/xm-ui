/** 视频卡片已拖到桌面时留在窗口里的占位。外观归 `DetachGhost`。 */
import { DetachGhost } from '../DetachGhost'

export function VideoCardDetachGhost(props: { onRecall: () => void }) {
  return <DetachGhost radius="xl" class="z-[11]" onRecall={props.onRecall} />
}
