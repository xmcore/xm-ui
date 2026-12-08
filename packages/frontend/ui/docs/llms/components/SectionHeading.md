# SectionHeading

- 分类：其他组件
- 源码：`src/components/SectionHeading.tsx`

```ts
import { SectionHeading } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `titlePart1` | `string \| JSX.Element` | 否 | 标题第一部分文本或 JSX |
| `titlePart2` | `string \| JSX.Element` | 否 | 标题第二部分文本（包含高亮渐变）或 JSX |
| `title` | `string \| JSX.Element` | 否 | 完整标题（若不区分 part1/part2 可直接传 title） |
| `badge` | `string \| JSX.Element` | 否 | 顶部徽章标签 |
| `desc` | `string \| JSX.Element` | 否 | 描述文字或 JSX |
| `gradientClass` | `string` | 否 | 自定义渐变 Tailwind / UnoCSS 类名 |
| `align` | `'center' \| 'left' \| 'right'` | 否 | 对齐方式，默认 center |
| `class` | `string` | 否 | 容器额外 Class |
