# Accordion

- 分类：其他组件
- 源码：`src/components/Accordion.tsx`

```ts
import { Accordion } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `activeKey` | `string \| string[]` | 否 | 当前激活展开的 key（受控） |
| `defaultActiveKey` | `string \| string[]` | 否 | 默认激活展开的 key（非受控） |
| `onChange` | `(key: string \| string[]) => void` | 否 | 展开切换回调 |
| `multiple` | `boolean` | 否 | 是否允许多个同时展开；默认 false（手风琴模式，仅单项展开） |
| `variant` | `'default' \| 'card' \| 'separated' \| 'ghost'` | 否 | 视觉变体风格：default(经典连续) \| card(独立外边框阴影卡片) \| separated(独立圆角胶囊块) \| ghost(幽灵通透) |
| `bordered` | `boolean` | 否 | 是否带边框（default 风格生效） |
| `ghost` | `boolean` | 否 | 幽灵通透模式 |
| `expandIconPosition` | `'left' \| 'right'` | 否 | 展开折叠图标位置，默认 'right' |
| `class` | `string` | 否 | 外层容器自定义 class |
| `children` | `JSX.Element` | 否 |  |
