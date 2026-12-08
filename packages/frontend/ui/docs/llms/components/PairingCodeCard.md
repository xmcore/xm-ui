# PairingCodeCard

- 分类：其他组件
- 源码：`src/components/PairingCodeCard.tsx`

```ts
import { PairingCodeCard } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `code` | `string` | 是 | 配对码字符串（如 6 位数字/字母） |
| `title` | `string` | 否 | 卡片标题 |
| `description` | `string` | 否 | 透明授权说明文案 |
| `expiresInSeconds` | `number` | 否 | 剩余有效秒数 |
| `loading` | `boolean` | 否 | 是否正在生成/刷新 |
| `onRefresh` | `() => void` | 否 | 刷新配对码回调 |
| `class` | `string` | 否 | 额外样式类 |
