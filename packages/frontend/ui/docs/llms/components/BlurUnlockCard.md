# BlurUnlockCard

- 分类：其他组件
- 源码：`src/components/BlurUnlockCard.tsx`

```ts
import { BlurUnlockCard } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `imageUrl` | `string` | 否 | 预览图或高清图 URL（未解锁时自动叠加高糊与遮罩） |
| `title` | `string` | 是 | 悬念标题，如“猜猜谁被夹门缝里了？” |
| `subtitle` | `string` | 否 | 副标题/悬念提示文案 |
| `priceYuan` | `number` | 否 | 解锁价格（单位：元，如 1.99） |
| `unlocked` | `boolean` | 否 | 是否已解锁 |
| `loading` | `boolean` | 否 | 正在发起支付/解锁中 |
| `unlockCount` | `number` | 否 | 已有多少位好友解锁 |
| `blurRadius` | `number` | 否 | 高斯模糊强度（像素，默认 18） |
| `unlockText` | `string` | 否 | 解锁按钮文案（默认 立即付费解锁） |
| `onUnlock` | `() => void` | 否 | 点击解锁回调 |
| `class` | `string` | 否 | 额外样式类 |
