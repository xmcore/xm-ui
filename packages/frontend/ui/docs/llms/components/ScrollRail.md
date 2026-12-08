# ScrollRail

- 分类：其他组件
- 源码：`src/components/ScrollRail.tsx`

```ts
import { ScrollRail } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `children` | `JSX.Element` | 否 | 插槽子元素（Slot 模式：任意卡片、Tab 按钮等） |
| `items` | `T[]` | 否 | 数据驱动模式：列表数据 |
| `renderItem` | `(item: T, index: number) => JSX.Element` | 否 | 数据驱动模式：渲染函数 |
| `showArrows` | `'auto' \| 'always' \| 'never'` | 否 | 左右步进箭头显示策略：'auto' (溢出时悬浮/显示) \| 'always' (总是显示) \| 'never' (从不显示)，默认 'auto' |
| `arrowPlacement` | `'overlay' \| 'inline'` | 否 | 箭头按钮排布位置：'overlay' (悬浮浮层覆盖于边缘) \| 'inline' (并列置于两端)，默认 'overlay' |
| `arrowVariant` | `'dark' \| 'light' \| 'ghost'` | 否 | 箭头视觉风格主题：'dark' (暗色半透明，适合多媒体全屏/3D舞台) \| 'light' (纯白浅色微投影，适合默认浅色主题) \| 'ghost' (极简微光)，默认 'light' |
| `hideScrollbar` | `boolean` | 否 | 是否隐藏浏览器原生滚动条，默认 true |
| `stepDistance` | `number` | 否 | 单次点击左右箭头平滑步进距离（像素），默认 220 |
| `gap` | `string` | 否 | 列表项排列间距 class，默认 'gap-2' |
| `class` | `string` | 否 | 外层宿主容器 class |
| `scrollClass` | `string` | 否 | 横向滚动容器 class |
| `contentClass` | `string` | 否 | 滚动内容内层容器 class |
| `ref` | `(el: HTMLDivElement) => void` | 否 | 暴露滚动容器 DOM 引用 |
