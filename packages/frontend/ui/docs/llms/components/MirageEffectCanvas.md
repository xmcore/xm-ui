# MirageEffectCanvas

- 分类：其他组件
- 源码：`src/components/fx/MirageEffectCanvas.tsx`

```ts
import { MirageEffectCanvas } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `type` | `EffectType` | 是 | 特效类型 (22 款全阶引擎) |
| `imageUrl` | `string` | 否 | 可选底图图片地址 (若无则使用暗夜默认纯净流光) |
| `config` | `any` | 否 | 特效高级物理力场配置 |
| `interactive` | `boolean` | 否 | 是否启用交互 (鼠标引力/斥力/触控) |
| `paused` | `boolean` | 否 | 是否暂停渲染 (用于节能休眠或离屏优化) |
| `class` | `string` | 否 | 容器自定义类名 |
| `style` | `JSX.CSSProperties` | 否 | 容器自定义样式 |
| `onReady` | `(engine: IEffectEngine) => void` | 否 | 引擎初始化就绪回调 |
