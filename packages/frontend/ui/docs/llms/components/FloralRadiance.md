# FloralRadiance

- 分类：其他组件
- 源码：`src/components/fx/FloralRadiance.tsx`

```ts
import { FloralRadiance } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `theme` | `FloralTheme` | 否 | 花海色彩主题 (默认 'crimson_joy') |
| `imageUrl` | `string` | 否 | 可选底图图片地址 (若无则使用暗夜默认纯净流光) |
| `showPoetry` | `boolean` | 否 | 是否显示诗词排版图层 |
| `poetryTitle` | `string` | 否 | 诗词主标题 |
| `poetrySub` | `string` | 否 | 诗词副标题 |
| `interactive` | `boolean` | 否 | 是否启用交互 (鼠标引力/斥力/触控)，默认为 true |
| `paused` | `boolean` | 否 | 是否暂停渲染 (用于节能休眠或离屏优化) |
| `class` | `string` | 否 | 自定义 CSS 类名 |
| `style` | `JSX.CSSProperties` | 否 | 自定义行内样式 |
| `onReady` | `(engine: FloralRadianceEngine) => void` | 否 | 引擎就绪生命周期回调，可取得底层 FloralRadianceEngine 实例 |
