# ImmersiveBackdrop

- 分类：其他组件
- 源码：`src/components/ImmersiveBackdrop/ImmersiveBackdrop.tsx`

```ts
import { ImmersiveBackdrop } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `url` | `string \| null \| (() => string \| null \| undefined)` | 否 | 背景图片 URL 或响应式获取函数 |
| `visible` | `boolean \| (() => boolean)` | 否 | 显隐控制，默认 true |
| `fallback` | `JSX.Element` | 否 | 当无背景图时的兜底插槽（例如音乐无封面时的径向微光底座） |
| `children` | `JSX.Element` | 否 |  |
| `class` | `string` | 否 |  |
| `style` | `JSX.CSSProperties` | 否 |  |
