# ApiPropsTable

- 分类：其他组件
- 源码：`src/components/ApiPropsTable.tsx`

```ts
import { ApiPropsTable } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `props` | `ApiPropRow[]` | 否 | Props 列表 |
| `events` | `ApiEventRow[]` | 否 | Events 列表 |
| `slots` | `ApiSlotRow[]` | 否 | Slots 列表 |
| `showTabs` | `boolean` | 否 | 是否显示分段切换器（多类 API 时自动显示），默认 true |
| `defaultTab` | `'props' \| 'events' \| 'slots'` | 否 | 默认激活的分段，默认 'props' |
| `class` | `string` | 否 |  |
