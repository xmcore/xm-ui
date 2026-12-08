# CurveButton

- 分类：通用基础
- 源码：`src/components/CurveButton.tsx`

```ts
import { CurveButton } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `align` | `'left' \| 'right'` | 否 | 奇数行还是偶数行（控制 Z-shape 偏左还是偏右），默认左 |
| `delay` | `number` | 否 | 延迟相位（秒数），用于流光和潮汐呼吸动画的 entry 延迟，默认 0 |
| `active` | `boolean` | 否 | 是否被激活/选中。若是激活态，彩虹曲线和文字将恒亮不灭 |
| `onClick` | `(e: MouseEvent) => void` | 否 | 点击事件 |
| `class` | `string` | 否 | 最外层容器自定义 class |
| `textClass` | `string` | 否 | 内部文字包装区自定义 class，例如供删除行做专属偏移 |
| `style` | `any` | 否 | 自定义 style |
| `children` | `JSX.Element` | 是 | 按钮内部的内容（图标 + 文字） |
| `gradientId` | `string` | 否 | 渐变色定义 id，防止页面中有多个不同渐变冲突，不传则自动生成唯一 ID |
| `colors` | `string[]` | 否 | 自定义流光渐变的颜色数组，若不传则使用默认的红橙黄绿青蓝紫 |
| `btnWidth` | `number \| string` | 否 | 按钮的自定义宽度，默认 180px |
| `noShift` | `boolean` | 否 | 在多列/网格平铺模式下，禁用 ±56px 水平偏置，使其在 Grid 单元格中严格规整居中 |
| `isMobile` | `boolean` | 否 | 是否为移动端紧凑模式 |
