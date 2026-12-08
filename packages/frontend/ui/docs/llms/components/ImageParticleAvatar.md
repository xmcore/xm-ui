# ImageParticleAvatar

- 分类：媒体特效
- 源码：`src/components/ParticleAvatar/ImageParticleAvatar.tsx`

```ts
import { ImageParticleAvatar } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `src` | `string` | 是 | 自拍照片 URL / Base64 / Blob 直链 |
| `size` | `number` | 否 | 尺寸 px，默认 120 |
| `density` | `number` | 否 | 粒子点阵采样密度 (横向点数)，默认 36 |
| `interactive` | `boolean` | 否 | 是否允许鼠标/触摸悬浮斥力交互，默认 true |
| `glowColor` | `string` | 否 | 外发光颜色，默认 '#38bdf8' |
| `class` | `string` | 否 | 外层样式类名 |
| `onClick` | `() => void` | 否 | 点击回调 |
