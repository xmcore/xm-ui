# MediaCube3D

- 分类：媒体特效
- 源码：`src/components/MediaCube3D/types.ts`

```ts
import { MediaCube3D } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `covers` | `string \| string[]` | 是 | 封面图片源： - 传 1 张：6 个面均自适应使用此图 - 传 2 张：前 2 面使用，剩余 4 面复用最后一张 - 传 N 张 (最多 6 张)：前 N 面依序使用，未指定的面全部复用最后一张 |
| `isPlaying` | `boolean` | 否 | 当前是否处于播放中状态（驱动自动旋转、音律脉冲震颤、以及各面自动切换为毛玻璃） |
| `size` | `number` | 否 | 魔方尺寸 (px)，默认 280 |
| `autoRotate` | `boolean` | 否 | 是否开启自动旋转（播放时加速，暂停时微动悬浮），默认 true |
| `rotateSpeed` | `number` | 否 | 旋转基础速度倍率，默认 1.0 |
| `rhythmEnergy` | `number` | 否 | 音频能量/节奏强度 (0 ~ 1.0)，随音乐节拍驱动魔方呼吸跳动与微旋转脉冲 |
| `perspective` | `number` | 否 | 透视距离 (px)，默认 1200 |
| `showGlow` | `boolean` | 否 | 是否显示底座全息光环，默认 true |
| `showCornerAnchors` | `boolean` | 否 | 是否显示面四角装饰光点，默认 false |
| `showFaceBorder` | `boolean` | 否 | 是否显示魔方各面外描边，默认 false |
| `glowColor` | `string` | 否 | 主题霓虹发光色，默认 var(--brand, #e11d48) |
| `faces` | `Partial<Record<MediaCubeFaceId, Partial<MediaCubeFaceConfig>>>` | 否 | 六个面的深度配置映射 |
| `slots` | `Partial<Record<MediaCubeFaceId, JSX.Element>>` | 否 | 六个面的快捷语法糖插槽映射 |
| `active` | `boolean \| (() => boolean)` | 否 | 组件激活状态（支持 KeepAlive 保活休眠） |
| `onClickFace` | `(face: MediaCubeFaceId, e: MouseEvent) => void` | 否 | 点击某个面时的回调 |
| `interactive` | `boolean` | 否 | 是否允许鼠标/手势拖拽旋转魔方观察各个面，默认 true |
| `class` | `string` | 否 | 外部容器 class |
| `style` | `JSX.CSSProperties \| string` | 否 | 外部容器 style |
