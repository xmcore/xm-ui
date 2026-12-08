# DiagonalTextHalf

- 分类：其他组件
- 源码：`src/components/DiagonalTextHalf/DiagonalTextHalf.tsx`

```ts
import { DiagonalTextHalf } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `text` | `string` | 是 |  |
| `keep` | `HalfKeep` | 是 | tl：只露左上三角 \| br：只露右下三角 |
| `angle` | `number` | 否 | 切口倾角（度）。正方形容器用默认 45°，切口正好穿过右上角与左下角 |
| `gap` | `number` | 否 | 切口退让量（占边长百分比，默认 0 严丝合缝；1~2 可留出发丝白缝） |
| `maskColor` | `string` | 否 |  |
| `class` | `string` | 否 |  |
| `textClass` | `string` | 否 |  |
| `shiftX` | `number` | 否 | 裁剪前整字平移（占容器边长 %），用于斜切徽标里黑/白沿中缝略错开 |
| `shiftY` | `number` | 否 |  |
| `textStyle` | `JSX.CSSProperties` | 否 | 作用于内层字形（字号、字重等）；驼峰与短横线键名均可，内部统一归一化 |
| `outlined` | `boolean` | 否 | 白字黑边：底层描边 + 顶层白色填充（浅底上仍可见） |
| `outlineColor` | `string` | 否 | 描边色，仅 `outlined` 时生效 |
| `outlineWidth` | `number` | 否 | 描边总宽（px，默认 2；字形外侧可见约一半），仅 `outlined` 时生效 |
