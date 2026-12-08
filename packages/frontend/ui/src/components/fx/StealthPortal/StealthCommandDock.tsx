/**
 * StealthCommandDock — 底栏中央表单。两端引力井已改为全屏背景。
 */

import type { JSX } from '@solidjs/web';
import type { AssistVisualMode } from '../RemoteStarMap/types'

export interface StealthCommandDockProps {
  mode: AssistVisualMode
  brandColor?: string
  paused?: boolean
  children: JSX.Element
  class?: string
  /** 窄屏：压缩表单横向间距，与底栏 Tab 同屏 */
  compact?: boolean
}

export function StealthCommandDock(props: StealthCommandDockProps) {
  return (
    <div class={['relative w-full', props.class].filter(Boolean).join(' ')}>
      <div
        class={[
          'relative z-10 mx-auto flex w-full items-center justify-center',
          props.compact
            ? 'max-w-full px-0.5'
            : 'max-w-[min(100%,56rem)] px-1 sm:px-3 md:px-6 lg:max-w-[min(100%,68rem)]',
        ].join(' ')}
      >
        <div class="xm-stealth-command-form mx-auto flex w-full min-w-0 max-w-none flex-1 items-center justify-center overflow-visible px-0">
          {props.children}
        </div>
      </div>
    </div>
  )
}
