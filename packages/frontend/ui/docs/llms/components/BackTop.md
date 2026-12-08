# BackTop

- 分类：反馈交互
- 源码：`src/components/BackTop.tsx`

```ts
import { BackTop } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `visibilityHeight` | `number` | 否 |  |
| `themeColor` | `string` | 否 |  |
| `enableBurst` | `boolean` | 否 |  |
| `burstCount` | `number` | 否 |  |
| `burstDuration` | `number` | 否 |  |
| `burstParticles` | `string[]` | 否 |  |
| `onComplete` | `() => void` | 否 |  |
| `onClick` | `(e: MouseEvent) => void` | 否 |  |
| `target` | `() => HTMLElement \| Window \| null` | 否 |  |
| `glass` | `boolean` | 否 | 是否启用全生态统一液态毛玻璃效果（默认 true） |
| `alwaysVisible` | `boolean` | 否 | 是否始终显示（用于文档预览与静态调试场景，默认 false） |
