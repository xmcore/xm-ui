# SegmentedControl

- 分类：导航布局
- 源码：`src/components/SegmentedControl.tsx`

```ts
import { SegmentedControl } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `options` | `SegmentedControlOption[]` | 是 |  |
| `value` | `string` | 是 |  |
| `onChange` | `(val: string) => void` | 是 |  |
| `class` | `string` | 否 |  |
| `size` | `'sm' \| 'md' \| 'lg'` | 否 |  |
| `shape` | `'pill' \| 'rounded'` | 否 | 造型风格：'pill'（默认全圆椭圆跑道胶囊）或 'rounded'（现代圆角矩形 rounded-xl） |
| `fullWidth` | `boolean` | 否 |  |
| `dense` | `boolean` | 否 | 非 fullWidth 时按文案收窄，不测死 min-width（工具栏分段器宜用 sm+dense） |
| `theme` | `'light' \| 'dark' \| 'auto'` | 否 |  |
| `glass` | `boolean` | 否 |  |
