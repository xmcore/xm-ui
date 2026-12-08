# ConfirmModal

- 分类：其他组件
- 源码：`src/components/ConfirmModal.tsx`

```ts
import { ConfirmModal } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `open` | `boolean` | 否 |  |
| `onClose` | `() => void` | 否 |  |
| `onConfirm` | `() => void \| Promise<void>` | 否 |  |
| `title` | `string` | 否 |  |
| `description` | `string` | 否 |  |
| `confirmText` | `string` | 否 |  |
| `cancelText` | `string` | 否 |  |
| `type` | `'warning' \| 'danger' \| 'info' \| 'success'` | 否 |  |
| `loading` | `boolean` | 否 |  |
| `width` | `string` | 否 |  |
| `children` | `JSX.Element` | 否 |  |
| `confirmPopconfirm` | `{ title: string \| JSX.Element; description?: string \| JSX.Element; okText?: string; okVariant?: 'primary' \| 'danger' \| 'warning'; }` | 否 | 确认按钮点击时的二次气泡确认（Popconfirm） |
| `zIndexKey` | `string` | 否 |  |
| `zIndex` | `number` | 否 |  |
| `glass` | `boolean` | 否 | 是否启用全局高阶通透毛玻璃视觉样式（包含 PC 桌面端与 H5 端） |
