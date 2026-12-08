# Popconfirm

- 分类：反馈交互
- 源码：`src/components/PopconfirmUtils.ts`

```ts
import { Popconfirm } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `title` | `string \| JSX.Element` | 是 |  |
| `description` | `string \| JSX.Element` | 否 |  |
| `onConfirm` | `() => void \| Promise<void>` | 是 |  |
| `onCancel` | `() => void` | 否 |  |
| `children` | `JSX.Element` | 是 |  |
| `okText` | `string` | 否 |  |
| `cancelText` | `string` | 否 |  |
| `okVariant` | `'primary' \| 'danger' \| 'warning'` | 否 |  |
| `placement` | `'auto' \| 'top' \| 'bottom' \| 'left' \| 'right' \| 'topRight' \| 'topLeft' \| 'bottomRight' \| 'bottomLeft'` | 否 |  |
| `confirmInput` | `PopconfirmConfirmInputConfig` | 否 | 若设置，弹层内显示输入框，仅当内容与 expected 完全一致（trim）时「确定」可点 |
| `disabled` | `boolean` | 否 |  |
