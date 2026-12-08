# ContactSlotMultiSelect

- 分类：其他组件
- 源码：`src/components/ContactSlotMultiSelect.tsx`

```ts
import { ContactSlotMultiSelect } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `items` | `(string \| ContactSlotItem)[]` | 是 | 已选项目列表（支持纯文本名称数组或完整 ContactSlotItem 对象数组） |
| `mode` | `'friend' \| 'group' \| 'all'` | 否 | 模式：'friend' \| 'group' \| 'all' (默认 'all') |
| `placeholder` | `string` | 否 | 空态主提示文案 |
| `description` | `string` | 否 | 空态副提示文案 |
| `pickText` | `string` | 否 | 挑选按钮文案 (默认“挑选”) |
| `disabled` | `boolean` | 否 | 是否禁用 |
| `class` | `string` | 否 | 容器额外样式类 |
| `onPick` | `() => void` | 否 | 点击卡槽、“更换”或“增减目标”时触发外部弹窗挑选 |
| `onRemove` | `(item: ContactSlotItem, index: number) => void` | 否 | 单独移除某一项的回调 |
| `onClear` | `() => void` | 否 | 清空全部已选项的回调 |
