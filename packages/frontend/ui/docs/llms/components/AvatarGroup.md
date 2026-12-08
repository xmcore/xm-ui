# AvatarGroup

- 分类：通用基础
- 源码：`src/components/AvatarGroup.tsx`

```ts
import { AvatarGroup } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `items` | `AvatarGroupItem[]` | 否 | 结构化数据源 |
| `srcs` | `string[]` | 否 | 纯图片 URL 列表快捷入口 |
| `names` | `string[]` | 否 | 纯名称列表快捷入口（通过首字母渐变生成头像） |
| `max` | `number` | 否 | 最多展示的头像数，超出则渲染 +N 徽章，默认 4 |
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg' \| number` | 否 | 头像尺寸，对齐 Avatar 标准：'xs'(24px) \| 'sm'(32px) \| 'md'(40px) \| 'lg'(48px) \| number，默认 'sm' |
| `shape` | `'circle' \| 'square'` | 否 | 头像形状：circle (圆形) \| square (圆角矩形)，默认 'circle' |
| `spacing` | `number` | 否 | 重叠间距（像素负值，如 -8），若不传则依据尺寸自动推导黄金重叠比 |
| `ringColor` | `string` | 否 | 外圈隔离描边颜色，防止重叠时粘连，默认 '#ffffff' |
| `ringWidth` | `number` | 否 | 外圈隔离描边宽度（像素），默认 2 |
| `showTooltip` | `boolean` | 否 | 是否启用 Tooltip 悬浮提示（悬浮头像看名称，悬浮+N看完整成员），默认 true |
| `overflowTitle` | `string` | 否 | 悬浮 +N 徽章时 Tooltip 的弹窗标题，默认 '更多成员' |
| `overflowVariant` | `'translucent' \| 'brand' \| 'subtle' \| 'dark'` | 否 | 溢出数量徽章风格：'translucent'(半透明磨砂遮罩，默认) \| 'brand'(品牌色) \| 'subtle'(低调灰) \| 'dark'(纯深色) |
| `overflowFormat` | `'plus' \| 'number' \| ((remaining: number) => string \| JSX.Element)` | 否 | 溢出数量文字格式：'plus'(默认 +N) \| 'number'(纯数字 N) \| 自定义函数 |
| `overflowClass` | `string` | 否 | 溢出数量徽章额外类名 |
| `overflowStyle` | `JSX.CSSProperties` | 否 | 溢出数量徽章额外行内样式 |
| `onOverflowClick` | `(e: MouseEvent) => void` | 否 | 点击溢出 +N 徽章事件 |
| `onItemClick` | `(item: AvatarGroupItem, index: number, e: MouseEvent) => void` | 否 | 点击单个头像事件 |
| `class` | `string` | 否 | 外部样式类名 |
| `style` | `JSX.CSSProperties` | 否 | 外部行内样式 |
| `children` | `JSX.Element` | 否 | 支持直接插槽模式传入子组件 |
