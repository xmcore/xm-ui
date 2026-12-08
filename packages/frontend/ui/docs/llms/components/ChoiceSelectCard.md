# ChoiceSelectCard

- 分类：表单输入
- 源码：`src/components/ChoiceSelect/types.ts`

```ts
import { ChoiceSelectCard } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `selected` | `boolean` | 否 |  |
| `recommended` | `boolean` | 否 | 角标「推荐」等，选中后自动隐藏以免与勾选重叠 |
| `recommendLabel` | `string` | 否 |  |
| `locked` | `boolean` | 否 |  |
| `disabled` | `boolean` | 否 |  |
| `layout` | `ChoiceSelectLayout` | 否 |  |
| `onClick` | `() => void` | 否 |  |
| `class` | `string` | 否 |  |
| `trailing` | `JSX.Element` | 否 | row：右侧自定义控件（设置钮、锁定标签等），勾选在末位自动补齐 |
| `showCheck` | `boolean` | 否 |  |
| `pickerItemId` | `string` | 否 | IndustryPicker 滚动定位锚点 |
| `children` | `JSX.Element` | 是 |  |
