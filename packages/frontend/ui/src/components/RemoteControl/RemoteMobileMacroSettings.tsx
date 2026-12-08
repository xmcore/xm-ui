/**
 * 移动端控制坞一键宏钉选（最多 3 项，开关即保存）
 */
import { createSignal, For, Show, onSettled } from 'solid-js'
import { SettingCard, SettingRow, Switch, toast } from '../../index'
import { REMOTE_SHORTCUTS } from './remoteToolbarShared'
import {
  MOBILE_MACRO_PIN_LIMIT,
  readRemoteMobileMacroPins,
  writeRemoteMobileMacroPins,
} from './remoteMobileMacros'

function shortcutKeys(label: string): string {
  const hit = label.match(/\(([^)]+)\)/)
  return hit ? hit[1] : ''
}

export function RemoteMobileMacroSettings(props: { class?: string }) {
  const [selected, setSelected] = createSignal<string[]>(readRemoteMobileMacroPins())

  onSettled(() => {
    setSelected(readRemoteMobileMacroPins())
  })

  const isOn = (action: string) => selected().includes(action)
  const atLimit = () => selected().length >= MOBILE_MACRO_PIN_LIMIT

  const toggle = (action: string, on: boolean) => {
    const prev = selected()
    if (!on) {
      if (prev.length <= 1) {
        toast.warning('至少保留 1 个一键宏')
        return
      }
      const next = prev.filter((a) => a !== action)
      setSelected(next)
      writeRemoteMobileMacroPins(next)
      return
    }
    if (prev.includes(action) || prev.length >= MOBILE_MACRO_PIN_LIMIT) {
      toast.info(`最多钉选 ${MOBILE_MACRO_PIN_LIMIT} 个一键宏`)
      return
    }
    const next = [...prev, action]
    setSelected(next)
    writeRemoteMobileMacroPins(next)
  }

  return (
    <SettingCard
      class={props.class}
      icon="i-carbon-flash"
      title="移动端一键宏"
      subtitle={`控制坞底部快捷，最多 ${MOBILE_MACRO_PIN_LIMIT} 项，拨动即保存`}
    >
      <For keyed={false} each={REMOTE_SHORTCUTS}>
        {(item, index) => {
          const action = () => item().action
          return (
            <SettingRow
              title={item().short}
              description={shortcutKeys(item().label)}
              divider={index !== REMOTE_SHORTCUTS.length - 1}
            >
              <Switch
                checked={isOn(action())}
                disabled={!isOn(action()) && atLimit()}
                aria-label={item().short}
                onChange={(on) => toggle(action(), on)}
              />
            </SettingRow>
          )
        }}
      </For>
      <Show when={atLimit()}>
        <p class="text-[11px] text-[var(--brand)] m-0 pt-1">已达上限，先关掉一项再换。</p>
      </Show>
    </SettingCard>
  )
}
