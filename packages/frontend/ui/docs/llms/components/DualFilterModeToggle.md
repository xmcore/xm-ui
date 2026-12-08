# DualFilterModeToggle

- 分类：其他组件
- 源码：`src/components/DualFilterModeToggle/DualFilterModeToggle.tsx`

```ts
import { DualFilterModeToggle } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `value` | `DualFilterModeValue` | 是 |  |
| `onChange` | `(val: DualFilterModeValue) => void` | 是 |  |
| `excludeLabel` | `string \| JSX.Element` | 否 |  |
| `allowLabel` | `string \| JSX.Element` | 否 |  |
| `excludeHint` | `string` | 否 |  |
| `allowHint` | `string` | 否 |  |
| `excludeTooltip` | `string` | 否 |  |
| `allowTooltip` | `string` | 否 |  |
| `excludeSuffix` | `JSX.Element` | 否 |  |
| `allowSuffix` | `JSX.Element` | 否 |  |
| `allowCount` | `number` | 否 |  |
| `maskColor` | `string` | 否 |  |
| `disabled` | `boolean` | 否 |  |
| `class` | `string` | 否 |  |
| `allowDeckId` | `string` | 否 | 白名单舱 DOM id（CrossRefChip 锚点） |
| `excludeDeckId` | `string` | 否 | 黑名单舱 DOM id |
