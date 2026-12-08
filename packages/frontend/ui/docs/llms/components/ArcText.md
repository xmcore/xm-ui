# ArcText

- 分类：其他组件
- 源码：`src/components/ArcText.tsx`

```ts
import { ArcText } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `text` | `string` | 是 | 显示的文本 |
| `radius` | `number` | 否 | 圆弧半径 (像素，默认 50) |
| `size` | `number` | 否 | SVG 画布尺寸 (宽/高)，默认根据半径自适应 |
| `placement` | `'top' \| 'bottom' \| 'full' \| 'dual'` | 否 | top / bottom 单弧 \| full 整环（下半易倒置，不建议菜单用）\| dual 上下双弧同文案（正向可读，适合圆环菜单环绕） |
| `startOffset` | `string` | 否 | 文字起始偏移百分比，默认 '50%' (水平居中) |
| `textAnchor` | `'middle' \| 'start' \| 'end'` | 否 | 文字锚点：'middle' \| 'start' \| 'end'，默认 'middle' |
| `fontSize` | `number \| string` | 否 | 字号大小 (默认 11px) |
| `fontWeight` | `string \| number` | 否 | 字体字重 |
| `letterSpacing` | `string` | 否 | 字间距 (默认 '0.12em') |
| `color` | `string` | 否 | 文字填充颜色 (默认 'currentColor') |
| `animateRotate` | `boolean` | 否 | 是否开启环绕缓慢旋转 |
| `rotateDuration` | `number` | 否 | 旋转一周所需时间 (秒，默认 24s) |
| `class` | `string` | 否 | 自定义 class |
| `style` | `JSX.CSSProperties \| string` | 否 | 自定义 style |
| `children` | `JSX.Element` | 否 | 可选嵌套子元素 (如中心图标/按钮) |
