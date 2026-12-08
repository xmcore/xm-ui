// ═══ 表单控件、输入选择与取色器零件 ═══
export {
  Form,
  FormItem,
  FormField,
  AutoForm,
  createForm,
  useFormContext,
  columnsToFormSchema,
  type FormProps,
  type FormContextValue,
  type Validator,
  type FormItemProps,
  type FormFieldProps,
  type XmFormSchema,
  type XmFieldType,
  type XmColumnFormField,
} from '../../components/Form'

export { Button, Button as XmButton, type ButtonProps } from '../../components/Button'
export { BurstButton, BURST_DEFAULT_ICONS, type BurstButtonProps } from '../../components/BurstButton'
export { TrashThrowButton, type TrashThrowButtonProps } from '../../components/TrashThrowButton'
export { PulseActionButton, type PulseActionButtonProps, type PulseActionEffect } from '../../components/PulseActionButton'
export {
  HeartTrafficLights,
  type HeartTrafficLightsProps,
  type HeartTrafficVariant,
  type HeartTrafficSize,
  type HeartTrafficAction,
} from '../../components/HeartTrafficLights'
export { Kbd, type KbdProps } from '../../components/Kbd'
export { VersionSelector, type VersionSelectorProps, type VersionItem } from '../../components/VersionSelector'
export { ArchiveExportButton, type ArchiveExportButtonProps, ArchiveImportButton, type ArchiveImportButtonProps } from '../../components/archive'
// CanvasEffect 依赖 three.js（可选 peer），已移入子路径入口 '@xmcore/ui/fx'
export { FloatButton, type FloatButtonProps } from '../../components/FloatButton'
export { IconButton, type IconButtonProps } from '../../components/IconButton'
export { ToolbarIconButtons, type ToolbarIconButtonsProps, type ToolbarIconButtonItem } from '../../components/ToolbarIconButtons'
export { Input, inputTrailingActionBtnClass, type InputProps, InputIpSegment, type InputIpSegmentProps } from '../../components/Input'
export type { InputIpSegmentProps as XmInputIpSegmentProps } from '../../components/InputIpSegment'
export { FloatingSearch, FloatingSearch as ExpandableSearch, type FloatingSearchProps, type FloatingSearchProps as ExpandableSearchProps } from '../../components/FloatingSearch'
export { OtpSendRow, type OtpSendRowProps, type OtpAuthMode } from '../../components/OtpSendRow'
export { DatePicker, type DatePickerProps } from '../../components/DatePicker'
export { PhonePreviewFrame, type PhonePreviewFrameProps } from '../../components/PhonePreviewFrame'
export { DateRangePicker, type DateRangePickerProps } from '../../components/DateRangePicker'
export { TimePicker, type TimePickerProps } from '../../components/TimePicker'
export { ScheduleCycleSelector, type ScheduleCycleSelectorProps, type ScheduleCycleMode } from '../../components/ScheduleCycleSelector'
export { PasswordInput, type PasswordInputProps } from '../../components/PasswordInput'
export { Textarea, type TextareaProps } from '../../components/Textarea'
export { Select, type SelectProps, type SelectOption } from '../../components/Select'
export { TreeSelect, type TreeSelectProps } from '../../components/TreeSelect'
export { Checkbox, Checkbox as XmCheckbox, type CheckboxProps } from '../../components/Checkbox'
export { BatchSelectGroup, type BatchSelectGroupProps } from '../../components/BatchSelectGroup'
export { BatchActionBar, type BatchActionBarProps } from '../../components/BatchActionBar'
export { Switch, Toggle, FormSwitch, type SwitchProps } from '../../components/Switch'
export { RadioGroup, type RadioGroupProps, type RadioOption } from '../../components/RadioGroup'
export {
  DualFilterModeToggle,
  type DualFilterModeToggleProps,
  type DualFilterModeValue,
} from '../../components/DualFilterModeToggle'
export { DiagonalTextHalf, type DiagonalTextHalfProps } from '../../components/DiagonalTextHalf'
export { RangeSlider, RangeSlider as Slider, type RangeSliderProps, type RangeSliderProps as SliderProps } from '../../components/RangeSlider'
export { IndustryPicker, type IndustryProfile, type IndustryPickerProps } from '../../components/IndustryPicker'
export {
  ChoiceSelectCard,
  ChoiceSelectGrid,
  choiceSelectShellClass,
  CHOICE_GRID_PRESETS,
  type ChoiceSelectCardProps,
  type ChoiceSelectGridProps,
  type ChoiceSelectLayout,
} from '../../components/ChoiceSelect'
export { RegionPicker, type RegionNode, type RegionPickerProps } from '../../components/RegionPicker'
export { ColorDotPicker, type ColorDotPickerProps, type ColorDotItem } from '../../components/ColorDotPicker'
export { ColorPalettePicker, type ColorPalettePickerProps, type ColorPaletteItem, DEFAULT_COLOR_PRESETS } from '../../components/ColorPalettePicker'
export { ColorPicker, type ColorPickerProps } from '../../components/ColorPicker'
export { ColorSelect, type ColorSelectProps, type ColorSelectOption } from '../../components/ColorSelect'
export { Cascader, type CascaderProps, type CascaderOption } from '../../components/Cascader'
export { Transfer, type TransferProps, type TransferItem } from '../../components/Transfer'
export { AutoComplete, type AutoCompleteProps, type AutoCompleteOption } from '../../components/AutoComplete'
export { Mentions, type MentionsProps, type MentionOption } from '../../components/Mentions'
export { Rate, type RateProps } from '../../components/Rate'
export { Signature, type SignatureProps } from '../../components/Signature'
export { InputNumber, type InputNumberProps } from '../../components/InputNumber'
export {
  NumberUnitInput,
  COMPACT_NUMBER_UNIT_INPUT_CLASS,
  type NumberUnitInputProps,
} from '../../components/NumberUnitInput'
export { AiModelConfigForm, type AiModelConfigFormProps, type AiModelConfig, DEFAULT_AI_PROVIDERS, type AiProviderPreset } from '../../components/AiModelConfigForm'

export { SettingCard, SettingRow, SettingTile, ActionTile, MetricTile, StatusLine, ReplyEngineCard, type SettingCardProps, type SettingRowProps, type SettingTileProps, type ActionTileProps, type MetricTileProps, type StatusLineProps, type ReplyEngineCardProps, type ReplyEngineMode } from '../../components/SettingCard'
export {
  CrossRefChip,
  type CrossRefChipProps,
  type CrossRefTargetAnchor,
  type CrossRefEdge,
  type CrossRefSourceAnchor,
} from '../../components/CrossRefChip'
export { HotkeyRecorder, type HotkeyRecorderProps } from '../../components/HotkeyRecorder'
export { ContactSlotSelect, type ContactSlotSelectProps } from '../../components/ContactSlotSelect'
export { ContactSlotMultiSelect, type ContactSlotMultiSelectProps, type ContactSlotItem } from '../../components/ContactSlotMultiSelect'
export {
  QWERTY_NORMAL_ROWS,
  QWERTY_SYMBOL_ROWS,
  QWERTY_MORE_ROWS,
  NumberLayout,
} from '../../components/KeyboardLayouts'
export { KeyboardPetBar, type KeyboardPetBarProps } from '../../components/KeyboardPetBar'
export { SelectOptionsList, type SelectOptionsListProps } from '../../components/SelectOptionsList'
export { KeyboardSkinModal, type KeyboardSkinModalProps } from '../../components/KeyboardSkinModal'
export { QwertyLayout, type QwertyLayoutProps } from '../../components/keyboardQwerty'
export { KEYBOARD_SKINS, getKeyboardSkin, type KeyboardSkin, type KeyboardSkinStyle } from '../../components/keyboardSkins'
