# Room3DViewport

- 分类：其他组件
- 源码：`src/components/Room3DViewport/index.tsx`

```ts
import { Room3DViewport } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `roomName` | `string` | 是 | 房间名称 |
| `themeCode` | `'cozy' \| 'nordic' \| 'cyber_light'` | 否 | 房间主题风格 |
| `items` | `Room3DItem[]` | 是 | 房间内摆件列表 |
| `selectedItemId` | `string` | 否 | 当前选中的摆件 ID |
| `raidMode` | `boolean` | 否 | 是否处于潜入偷宝模式（true=访客偷宝，false=房主布置） |
| `heightClass` | `string` | 否 | 容器高度类名 |
| `onSelectItem` | `(item: Room3DItem) => void` | 否 | 选中摆件回调 |
| `onPrimaryAction` | `(item: Room3DItem) => void` | 否 | 点击“偷取/解锁”或“设置题锁”主操作按钮回调 |
