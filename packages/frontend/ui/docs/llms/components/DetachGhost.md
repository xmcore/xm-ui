# DetachGhost

- 分类：其他组件
- 源码：`src/components/DetachGhost.tsx`

```ts
import { DetachGhost } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `icon` | `string` | 否 | 默认 `i-carbon-launch` |
| `dashed` | `boolean` | 否 | 默认虚线框；照片等只要图标时关 |
| `shape` | `'rect' \| 'circle'` | 否 |  |
| `radius` | `'xl' \| '2xl'` | 否 | 矩形圆角，默认 2xl；视频卡用 xl |
| `class` | `string` | 否 |  |
| `title` | `string` | 否 |  |
| `onRecall` | `() => void` | 是 |  |
| `children` | `JSX.Element` | 否 |  |
