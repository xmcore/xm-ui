# Button

- 分类：通用基础
- 源码：`src/components/Button.tsx`

```ts
import { Button } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `variant` | `'primary' \| 'secondary' \| 'outline' \| 'ghost' \| 'danger' \| 'gradient' \| 'warning' \| 'light' \| 'soft-circle'` | 否 |  |
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'small' \| 'medium' \| 'large'` | 否 |  |
| `loading` | `boolean` | 否 |  |
| `fullWidth` | `boolean` | 否 |  |
| `icon` | `string` | 否 |  |
| `danger` | `boolean` | 否 |  |
| `confirmTitle` | `string \| JSX.Element` | 否 |  |
| `confirmDescription` | `string \| JSX.Element` | 否 |  |
| `confirmOkText` | `string` | 否 |  |
| `confirmCancelText` | `string` | 否 |  |
| `confirmOkVariant` | `'primary' \| 'danger' \| 'warning'` | 否 |  |
| `confirmPlacement` | `'auto' \| 'top' \| 'bottom' \| 'left' \| 'right' \| 'topRight' \| 'topLeft' \| 'bottomRight' \| 'bottomLeft'` | 否 |  |
| `confirmDisabled` | `boolean` | 否 |  |
| `onConfirm` | `() => void \| Promise<void>` | 否 |  |
| `onCancel` | `() => void` | 否 |  |
| `tooltip` | `string \| JSX.Element` | 否 |  |
| `tooltipPlacement` | `'top' \| 'bottom' \| 'left' \| 'right'` | 否 |  |
| `minimal` | `boolean` | 否 | 简约配置：不带 padding、不限最小宽高，只渲染图标/内容，适合超紧凑场景或纯图标悬浮提示 |
| `glass` | `boolean` | 否 | 毛玻璃/透光背景适配模式：针对 3 段式毛玻璃弹窗等场景， hover 时维持高对比度白字与半透明边框 |
| `cyber` | `boolean` | 否 | 数据驱动配置：是否开启全息科幻流光按钮特效 |
| `cyberConfig` | `{ glow?: string border?: string gradientStart?: string gradientEnd?: string }` | 否 |  |
| `cyberEffect` | `'lightning' \| 'charging' \| 'explosion' \| 'torrent' \| 'current' \| 'spotlight' \| 'crack' \| 'water' \| 'snow' \| 'ice' \| 'tornado' \| 'sand' \| 'cloud' \| 'tsunami' \| 'spark'` | 否 | 数据驱动可选的内部 Canvas 动画特效 |
