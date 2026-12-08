# XMCashcowBg

- 分类：其他组件
- 源码：`src/components/XMCashcowBg.tsx`

```ts
import { XMCashcowBg } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `pattern` | `XMCashcowBgPattern` | 否 | 背景底纹类型：细网格 \| 点阵 \| 无，默认 'none'（保持线条背景极致干净） |
| `intensity` | `XMCashcowBgIntensity` | 否 | 线条清晰度浓度：轻柔 \| 适中 \| 鲜明，默认 'medium' |
| `animated` | `boolean` | 否 | 是否开启流光动画，默认 true |
| `showCurves` | `boolean` | 否 | 是否展示创意丝带平行线束，默认 true |
| `showGlow` | `boolean` | 否 | 是否展示角落精密同心弧与坐标锚点，默认 true |
| `speed` | `number` | 否 | 流光动画速度倍率（0.5 ~ 3），默认 1 |
| `color` | `string` | 否 | 自定义主题色（默认读取当前产品 var(--brand)） |
| `children` | `JSX.Element` | 否 | 前景内容插槽 |
| `class` | `string` | 否 | 容器自定义类名 |
