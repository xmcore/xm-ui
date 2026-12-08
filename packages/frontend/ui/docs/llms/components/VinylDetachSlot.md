# VinylDetachSlot

- 分类：其他组件
- 源码：`src/components/NowPlaying/VinylDetachSlot.tsx`

```ts
import { VinylDetachSlot } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `appearance` | `() => Omit<VinylDetachPayload, 'actions'>` | 是 | 桌面上那张唱片的外观（封面、歌名、播放态……）；拖出期间的变化自动同步过去 |
| `actions` | `VinylDetachAction[]` | 否 | 桌面唱片悬停时追加的操作按钮 |
| `enabled` | `boolean` | 否 | 是否允许拖出，默认 true |
| `onClick` | `() => void` | 否 | 桌面唱片被单击 / 双击；缺省 = 对槽位内的唱片派发一次同名事件（沿用它原有的点击逻辑） |
| `onDblClick` | `() => void` | 否 |  |
| `recallOnItemChange` | `boolean` | 否 | 为 true 时：仅在拖出态下槽位 id 与拖出当刻 id 仍一致却又发生变更这类边界场景才主动收回（默认 false）。 唱片墙虚拟列表滚动会复用槽位并改掉 id，必须为 false，否则桌面唱片会被误收回。 固定角色槽位（当前播放头图）同样传 false，外观由 payload 同步即可。 |
| `class` | `string` | 否 |  |
| `style` | `JSX.CSSProperties` | 否 |  |
| `children` | `JSX.Element` | 是 |  |
