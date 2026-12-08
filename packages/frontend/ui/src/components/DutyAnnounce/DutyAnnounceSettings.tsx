import { Component } from '../../utils/solidCompat'
import { Select } from '../Select'
import { Switch } from '../Switch'
import { SystemVoicePicker, type NeuralPackState } from '../SystemVoicePicker'
import { DUTY_LEAD_OPTIONS, type DutyAnnounceValue } from './dutyAnnounce'

export interface DutyAnnounceSettingsProps {
  value: DutyAnnounceValue
  onChange: (patch: Partial<DutyAnnounceValue>) => void
  /** 离线神经音色包（可选，产品接入后追加 8 个中文真人音色） */
  neural?: NeuralPackState
  previewNeural?: (voiceId: string) => Promise<void>
  stopNeural?: () => void
}

/** 到点电脑播报设置：音色（行内试听）、提前量、是否给承办人发消息。 */
export const DutyAnnounceSettings: Component<DutyAnnounceSettingsProps> = (props) => {
  return (
    <div class="flex flex-col gap-3">
      <Switch
        checked={props.value.enabled}
        onChange={(enabled) => props.onChange({ enabled })}
        label="到点电脑播报"
        description="有具体钟点的约定，到点前用本机喇叭念出来，方便提前出发"
      />
      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <SystemVoicePicker
          label="播报音色"
          value={props.value.voiceUri}
          onChange={(voiceUri) => props.onChange({ voiceUri })}
          disabled={!props.value.enabled}
          previewText="接车提醒试听。后天下午三点，大学城地铁站二号出口，请提前出发。"
          neural={props.neural}
          previewNeural={props.previewNeural}
          stopNeural={props.stopNeural}
        />
        <Select
          size="sm"
          label="提前多久"
          value={String(props.value.leadMinutes || 60)}
          options={DUTY_LEAD_OPTIONS}
          onChange={(v) => props.onChange({ leadMinutes: Number(v) || 60 })}
          disabled={!props.value.enabled}
        />
      </div>
      <Switch
        checked={props.value.notifyAssignee}
        onChange={(notifyAssignee) => props.onChange({ notifyAssignee })}
        label="同时发微信给承办人"
        description="播报时给这张卡片上配置的接车人发一条提醒"
        disabled={!props.value.enabled}
      />
    </div>
  )
}