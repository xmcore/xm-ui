# CheckoutModal

- 分类：其他组件
- 源码：`src/components/CheckoutModal/types.ts`

```ts
import { CheckoutModal } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `open` | `boolean` | 是 |  |
| `onClose` | `() => void` | 是 |  |
| `title` | `string` | 否 |  |
| `description` | `string` | 否 |  |
| `width` | `number \| string` | 否 |  |
| `order` | `CheckoutOrderInfo` | 是 |  |
| `planOptions` | `CheckoutPlanOption[]` | 否 |  |
| `selectedPlanId` | `string` | 否 |  |
| `onSelectPlan` | `(plan: CheckoutPlanOption) => void` | 否 |  |
| `methods` | `CheckoutPaymentMethod[]` | 否 |  |
| `activeMethodId` | `string` | 否 |  |
| `onMethodChange` | `(methodId: string) => void` | 否 |  |
| `loading` | `boolean` | 否 |  |
| `payButtonText` | `string` | 否 |  |
| `onPay` | `(payload: { methodId: string; planId?: string }) => void \| Promise<void>` | 否 |  |
| `onRedeemCard` | `(code: string) => void \| Promise<void>` | 否 |  |
| `extraHeader` | `JSX.Element` | 否 |  |
| `extraFooter` | `JSX.Element` | 否 |  |
| `footer` | `JSX.Element` | 否 |  |
