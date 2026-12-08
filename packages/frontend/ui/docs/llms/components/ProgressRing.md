# ProgressRing

- 分类：数据展示
- 源码：`src/components/ProgressRing.tsx`

```ts
import { ProgressRing } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `value` | `number` | 否 | 进度值 (0 - 100) |
| `size` | `number \| string` | 否 | 圆环主体尺寸（像素数值），默认 24 |
| `strokeWidth` | `number` | 否 | 描边粗细，未传时根据 size 自适应 (微型 1.8px, 中等 2.2px) |
| `status` | `ProgressRingStatus` | 否 | 状态：normal \| active(下载中) \| success(完成) \| failed(失败) \| pending(排队) |
| `trackColor` | `string` | 否 | 轨道背景颜色（可选） |
| `strokeColor` | `string` | 否 | 进度前景高亮颜色（可选） |
| `gap` | `number` | 否 | 外扩间距（用于环绕在 children 外部时的间距，默认 0） |
| `showInner` | `boolean` | 否 | 是否在圆心展示微型图标（如成功对勾、失败叹号），仅在独立微型模式下生效 |
| `animated` | `boolean` | 否 | 环形旋转动画（如排队时微转动），默认 pending 状态开启 |
| `children` | `JSX.Element` | 否 | 子元素（如黑胶唱片主体或自定义居中内容） |
| `title` | `string` | 否 | 悬浮文字提示 |
