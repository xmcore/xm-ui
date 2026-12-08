/** 唱片已拖到桌面时留在窗口里的圆形占位。外观归 `DetachGhost`。 */
import { DetachGhost } from '../DetachGhost'

export function VinylDetachGhost(props: { size: number; onRecall: () => void }) {
  return <DetachGhost shape="circle" class="z-[11]" onRecall={props.onRecall} />
}
