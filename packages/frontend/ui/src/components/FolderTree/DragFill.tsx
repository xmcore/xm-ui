import { isTauri } from '@xmcore/utils';
import { triggerSharedStartDrag } from '../../hooks/useTauriWindowDrag';

export function DragFill() {
    let origin: { x: number; y: number } | null = null

    function onMouseDown(e: MouseEvent) {
        if (e.button !== 0) return
        origin = { x: e.clientX, y: e.clientY }
    }

    function onMouseMove(e: MouseEvent) {
        if (!origin) return
        if (Math.abs(e.clientX - origin.x) > 5 || Math.abs(e.clientY - origin.y) > 5) {
            origin = null
            if (isTauri()) {
                triggerSharedStartDrag()
            }
        }
    }

    function onMouseUp() {
        origin = null
    }

    return (
        <div
            class="flex-1 min-h-[40px] w-full"
            onMouseDown={onMouseDown}
            onMouseMove={onMouseMove}
            onMouseUp={onMouseUp}
        />
    )
}
