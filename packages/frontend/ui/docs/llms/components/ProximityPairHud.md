# ProximityPairHud

- 分类：其他组件
- 源码：`src/components/ProximityPairHud.tsx`

```ts
import { ProximityPairHud } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `mode` | `ProximityChannelMode` | 是 | 当前配对通道 |
| `onModeChange` | `(mode: ProximityChannelMode) => void` | 是 | 切换配对通道 |
| `localPairCode` | `string` | 是 | 本机房间配对码 |
| `targetPairCode` | `string` | 是 | 输入的好友配对码 |
| `onTargetPairCodeChange` | `(code: string) => void` | 是 | 更新好友配对码 |
| `status` | `'idle' \| 'scanning' \| 'paired' \| 'error'` | 是 | 配对状态 |
| `statusText` | `string` | 否 | 状态提示文案 |
| `onTriggerPair` | `() => void` | 是 | 发起碰一碰/潜入 |
