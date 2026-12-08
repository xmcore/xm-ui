# UsbDevicePortCard

- 分类：其他组件
- 源码：`src/components/UsbDevicePortCard.tsx`

```ts
import { UsbDevicePortCard } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `deviceName` | `string` | 是 |  |
| `serial` | `string` | 是 |  |
| `busPort` | `string` | 否 |  |
| `deviceType` | `string` | 否 |  |
| `isShared` | `boolean` | 是 |  |
| `boundClientIp` | `string` | 否 |  |
| `onToggleShare` | `() => void` | 否 |  |
| `onDelete` | `() => void` | 否 |  |
| `loading` | `boolean` | 否 |  |
