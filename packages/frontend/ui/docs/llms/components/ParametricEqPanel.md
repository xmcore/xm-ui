# ParametricEqPanel

- 分类：其他组件
- 源码：`src/components/ParametricEqPanel.tsx`

```ts
import { ParametricEqPanel } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `gains` | `number[]` | 是 | 10 段增益值 (dB, -12 ~ +12) |
| `onChange` | `(gains: number[]) => void` | 否 | 频段增益变更 |
| `preset` | `string` | 否 | 当前预设 key |
| `presets` | `EqPresetOption[]` | 否 | 可选预设列表 |
| `onPresetChange` | `(preset: string, gains: number[]) => void` | 否 | 预设切换回调 |
| `enabled` | `boolean` | 否 | 是否启用均衡器 |
| `onToggleEnabled` | `(enabled: boolean) => void` | 否 | 开关均衡器回调 |
| `disabled` | `boolean` | 否 | 禁用态 |
| `class` | `string` | 否 |  |
