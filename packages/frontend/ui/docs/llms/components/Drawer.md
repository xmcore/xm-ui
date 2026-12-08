# Drawer

- 分类：反馈交互
- 源码：`src/components/Drawer.tsx`

```ts
import { Drawer } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `open` | `boolean` | 是 |  |
| `onClose` | `() => void` | 是 |  |
| `title` | `JSX.Element` | 否 |  |
| `description` | `JSX.Element` | 否 |  |
| `children` | `JSX.Element` | 是 |  |
| `footer` | `JSX.Element` | 否 |  |
| `maskClosable` | `boolean` | 否 |  |
| `placement` | `'right' \| 'left' \| 'bottom' \| 'top'` | 否 |  |
| `width` | `string` | 否 |  |
| `height` | `string` | 否 |  |
| `class` | `string` | 否 |  |
| `containerClass` | `string` | 否 | 外层 fixed 容器 class（勿在此写 `z-[999999]` 等；用 `containerZIndexKey`） |
| `containerZIndexKey` | `XmZDrawerContainerKey` | 否 | 规范叠档（默认 `drawer`）。须压过多层弹窗时用 `drawerElevated`。 |
| `containerZIndex` | `number` | 否 | 逃逸用外层裸 `z-index`（极少用）。与 `containerZIndexKey` 同时存在时以此为准。 禁止 `XM_Z_INDEX.xxx + N`。 |
| `noPadding` | `boolean` | 否 |  |
| `hideHeader` | `boolean` | 否 | 是否隐藏头部（移动端 BottomSheet 默认 true，绝禁顶部生硬标题与 ） |
| `hideHandleBar` | `boolean` | 否 | 是否隐藏顶部手柄条（默认 false） |
| `bodyClass` | `string` | 否 |  |
| `glass` | `boolean` | 否 | 是否启用全局高阶通透毛玻璃视觉样式（包含 PC 桌面端与 H5 端） |
| `ignoreSafeArea` | `boolean` | 否 | 是否关闭移动端底部安全区自动避让（默认 false） |
