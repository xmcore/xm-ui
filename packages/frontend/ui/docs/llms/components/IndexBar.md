# IndexBar

- 分类：其他组件
- 源码：`src/components/IndexBar.tsx`

```ts
import { IndexBar } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `indexes` | `string[]` | 否 | 完整索引列表（默认 A-Z + #），仅存在于 availableIndexes 中的才会高亮可点击 |
| `availableIndexes` | `string[]` | 否 | 当前有数据的字母集合，不在此集合中的字母将置灰禁用 |
| `activeLetter` | `string` | 否 | 外部受控激活字母（为空则内部自管理） |
| `onSelect` | `(index: string) => void` | 否 | 选中时的回调 |
| `class` | `string` | 否 | 自定义外层样式 |
| `glass` | `boolean` | 否 | 是否为毛玻璃/深色背景模式 |
