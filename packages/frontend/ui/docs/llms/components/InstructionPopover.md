# InstructionPopover

- 分类：其他组件
- 源码：`src/components/InstructionPopover.tsx`

```ts
import { InstructionPopover } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `children` | `JSX.Element` | 是 | 触发元素，如设置卡片、操作按钮或文字标签 |
| `trigger` | `'hover' \| 'click'` | 否 | 触发方式：'hover' \| 'click'，默认为 'hover' |
| `placement` | `PopoverProps['placement']` | 否 | 弹出位置：默认为 'top' |
| `showArrow` | `boolean` | 否 | 是否展示小三角箭头，默认 true |
| `popupClass` | `string` | 否 | 弹窗自定义类名 |
| `maxWidth` | `string` | 否 | 弹窗最大宽度，默认为 'max-w-[320px]' |
| `class` | `string` | 否 | 外层包装容器类名 |
