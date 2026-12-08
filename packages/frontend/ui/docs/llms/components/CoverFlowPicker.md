# CoverFlowPicker

- 分类：其他组件
- 源码：`src/components/coverFlowPickerTypes.ts`

```ts
import { CoverFlowPicker } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `options` | `CoverFlowPickerOption[] \| Accessor<CoverFlowPickerOption[]>` | 是 |  |
| `value` | `string \| Accessor<string>` | 是 |  |
| `onChange` | `(value: string) => void` | 是 |  |
| `label` | `string` | 否 |  |
| `class` | `string` | 否 |  |
| `showSteppers` | `boolean` | 否 | 是否显示左右步进按钮，默认 true |
| `frameless` | `boolean` | 否 | 去掉头像轨道的圆角边框与白底（全屏工作台等场景） |
