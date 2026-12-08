# Descriptions

- 分类：数据展示
- 源码：`src/components/Descriptions.tsx`

```ts
import { Descriptions } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `title` | `string \| JSX.Element` | 否 |  |
| `extra` | `string \| JSX.Element` | 否 |  |
| `items` | `DescriptionsItem[]` | 是 |  |
| `column` | `number` | 否 | 列数，默认 3 |
| `bordered` | `boolean` | 否 | 边框模式，默认 false |
| `layout` | `'horizontal' \| 'vertical'` | 否 | 布局方向，默认 'horizontal' |
| `size` | `'sm' \| 'md'` | 否 | 尺寸规格：sm 紧凑（适配弹窗），md 默认 |
| `class` | `string` | 否 |  |
