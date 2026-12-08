# LazyShaderStage

- 分类：其他组件
- 源码：`src/components/fx/canvasui/ShaderStagePlaceholder.tsx`

```ts
import { LazyShaderStage } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `fallback` | `() => JSX.Element` | 是 | 未激活或超出并发配额时的占位渲染 |
| `children` | `() => JSX.Element` | 是 | 激活后的真实着色器舞台内容 |
| `height` | `string` | 否 | 舞台高度，默认 '260px' |
| `class` | `string` | 否 |  |
