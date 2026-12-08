# WaxSealButton

- 分类：其他组件
- 源码：`src/components/Envelope/WaxSealButton.tsx`

```ts
import { WaxSealButton } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `label` | `string` | 否 | 封缄主文案 |
| `holdingLabel` | `string` | 否 | 蓄力中提示文案 |
| `sealedLabel` | `string` | 否 | 已封缄状态文案 |
| `holdMs` | `number` | 否 | 长按蓄力时长（毫秒），默认 900ms |
| `sealed` | `boolean` | 否 | 是否已完成封缄 |
| `disabled` | `boolean` | 否 | 是否禁用 |
| `loading` | `boolean` | 否 | 是否加载中 |
| `icon` | `string` | 否 | 印章中心图标（UnoCSS 类名） |
| `onSeal` | `() => void \| Promise<void>` | 否 | 蓄力完成回调 |
| `onClick` | `() => void` | 否 | 点击已封缄态回调 |
| `class` | `string` | 否 | 自定义附加类名 |
| `badge` | `JSX.Element` | 否 | 自定义徽标内容 |
