# ArcActionTrigger

- 分类：其他组件
- 源码：`src/components/ArcActionTrigger.tsx`

```ts
import { ArcActionTrigger } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `text` | `string` | 是 | 环形主提示文字 (如 "拖入视频 或 点击导入") |
| `subText` | `string` | 否 | 副标题或英文注解 (可选，与主文本交替对称显示) |
| `repeat` | `boolean` | 否 | 是否自动闭环对称重复文字 (默认 true，生成 A ✦ A 或 ✦ A ✦ B 闭环环形文字) |
| `icon` | `string` | 否 | 中心图标类名 (如 "i-carbon-video", "i-carbon-minimize", "i-carbon-video-add") |
| `iconContent` | `JSX.Element` | 否 | 自定义中心图标/内容插槽 (优先级高于 icon) |
| `theme` | `ArcActionTheme` | 否 | 主题色调 (默认 'brand') |
| `onClick` | `(e: MouseEvent) => void` | 否 | 点击回调 |
| `onDblClick` | `(e: MouseEvent) => void` | 否 | 双击回调 |
| `size` | `number` | 否 | 大圆外径尺寸 (像素，默认 176px，即 w-44 h-44) |
| `innerSize` | `number` | 否 | 小圆图标容器尺寸 (像素，默认 60px) |
| `fontSize` | `number` | 否 | 文字字号 (默认 12.5px) |
| `rotateDuration` | `number` | 否 | 旋转一周时长 (秒，默认 24s) |
| `disableRotate` | `boolean` | 否 | 是否禁用旋转动效 (默认 false) |
| `class` | `string` | 否 | 额外容器类名 |
