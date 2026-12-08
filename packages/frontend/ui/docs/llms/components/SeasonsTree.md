# SeasonsTree

- 分类：其他组件
- 源码：`src/components/fx/SeasonsTree.tsx`

```ts
import { SeasonsTree } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `imageUrl` | `string` | 否 | 可选底图图片地址 (若无则使用标准画廊四联画卷) |
| `interactive` | `boolean` | 否 | 是否启用交互 (鼠标象限天气巡航/生命脉冲)，默认为 true |
| `paused` | `boolean` | 否 | 是否暂停渲染 (用于节能休眠或离屏优化) |
| `class` | `string` | 否 | 自定义 CSS 类名 |
| `style` | `JSX.CSSProperties` | 否 | 自定义行内样式 |
| `onReady` | `(engine: SeasonsTreeEngine) => void` | 否 | 引擎就绪生命周期回调，可取得底层 SeasonsTreeEngine 实例 |
