# ServiceCapabilityCard

- 分类：其他组件
- 源码：`src/components/ForgeSuite/ServiceCapabilityCard.tsx`

```ts
import { ServiceCapabilityCard } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `title` | `string` | 是 | 服务名称 |
| `badge` | `string` | 否 | 关联包名或服务标识 |
| `icon` | `string` | 否 | UnoCSS 图标类名 |
| `description` | `string` | 是 | 服务能力描述 |
| `enabled` | `boolean` | 是 | 是否已启用 |
| `onToggle` | `(enabled: boolean) => void` | 是 | 开关变更回调 |
| `onConfigure` | `() => void` | 否 | 配置按钮点击回调 |
| `configureLabel` | `string` | 否 | 配置按钮文案，默认「参数配置」 |
| `onViewGuide` | `() => void` | 否 | 查看接入文档回调 |
| `statusExtra` | `JSX.Element` | 否 | 附加状态摘要节点 |
| `disabled` | `boolean` | 否 | 是否禁用开关 |
| `class` | `string` | 否 |  |
