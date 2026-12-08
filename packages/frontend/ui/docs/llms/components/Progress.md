# Progress

- 分类：数据展示
- 源码：`src/components/Progress.tsx`

```ts
import { Progress } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `percent` | `number` | 是 |  |
| `status` | `'normal' \| 'success' \| 'exception' \| 'warning'` | 否 |  |
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg'` | 否 |  |
| `showInfo` | `boolean` | 否 | 是否在右侧显示百分比或不确定态占位文案 |
| `indeterminate` | `boolean` | 否 | 无法获知总进度时（如跨域直链下载）：轨道内穿梭动画，不根据 percent 填充。 |
| `active` | `boolean` | 否 | 是否开启激活态流光动画（适用于运行中/已连接的定量进度条） |
| `indeterminateLabel` | `string` | 否 | 不确定进度时右侧文案，默认「…」；仅当 showInfo 为 true 时显示 |
| `tone` | `'default' \| 'inverse'` | 否 | default：常规页面背景； inverse：主色按钮等高对比底上使用浅色轨道/填充（如商店「下载本端」按钮内）。 |
| `infoClass` | `string` | 否 |  |
