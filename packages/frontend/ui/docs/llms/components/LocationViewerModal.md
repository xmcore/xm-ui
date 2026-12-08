# LocationViewerModal

- 分类：其他组件
- 源码：`src/components/LocationViewer/types.ts`

```ts
import { LocationViewerModal } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `open` | `boolean` | 是 |  |
| `onClose` | `() => void` | 是 |  |
| `location` | `LocationData \| null` | 否 |  |
| `title` | `string` | 否 |  |
| `readonly` | `boolean` | 否 | 是否只读（默认 true，若为 false 开启点击地图标点/选点模式） |
| `onSelectPoint` | `(coord: [number, number], address?: string) => void` | 否 | 标点/选点回调 |
