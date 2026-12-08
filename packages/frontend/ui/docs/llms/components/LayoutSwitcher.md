# LayoutSwitcher

- 分类：其他组件
- 源码：`src/components/MediaCoverView/LayoutSwitcher.tsx`

```ts
import { LayoutSwitcher } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `layout` | `Accessor<LayoutMode> \| LayoutMode` | 是 |  |
| `onChange` | `(mode: LayoutMode) => void` | 是 |  |
| `total` | `number` | 否 |  |
| `compact` | `boolean` | 否 |  |
| `hideLabel` | `boolean` | 否 |  |
| `hideCount` | `boolean` | 否 |  |
| `enableCube` | `boolean` | 否 | 是否开启 3D 立体魔方视听视图切换选项 (默认关闭，列表页默认专注于唱片墙与列表布局) |
