# FormItem

- 分类：表单输入
- 源码：`src/components/Form/FormItem.tsx`

```ts
import { FormItem } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `name` | `string` | 否 | 字段名（对应 Form values 的 key） |
| `label` | `string \| JSX.Element` | 否 | 标签 |
| `description` | `string \| JSX.Element` | 否 | 辅助描述 |
| `required` | `boolean` | 否 | 必填标记 |
| `layout` | `'vertical' \| 'horizontal'` | 否 | 布局方向 |
| `children` | `JSX.Element` | 是 | 子组件 |
