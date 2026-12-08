# StatusLine

- 分类：其他组件
- 源码：`src/components/SettingCard/MetricTile.tsx`

```ts
import { StatusLine } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `label` | `string \| JSX.Element` | 是 | 主文案（地址、名称），过长单行截断 |
| `badge` | `string` | 是 | 状态徽标，固定单行高度，禁止在窄行里折成胖胶囊 |
| `tone` | `TagType` | 否 |  |
| `class` | `string` | 否 |  |
