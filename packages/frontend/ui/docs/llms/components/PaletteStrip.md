# PaletteStrip

- 分类：其他组件
- 源码：`src/components/color/PaletteStrip.tsx`

```ts
import { PaletteStrip } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `name` | `string` | 否 |  |
| `primaryHex` | `string` | 是 |  |
| `algorithm` | `PaletteAlgorithm` | 否 |  |
| `blindnessMode` | `ColorBlindnessMode` | 否 |  |
| `shades` | `PaletteShade[]` | 否 |  |
| `showContrast` | `boolean` | 否 |  |
| `compact` | `boolean` | 否 |  |
| `onSelectShade` | `(shade: PaletteShade) => void` | 否 |  |
| `class` | `string` | 否 |  |
