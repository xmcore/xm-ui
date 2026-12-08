# CitationBadge

- 分类：其他组件
- 源码：`src/components/CitationBadge.tsx`

```ts
import { CitationBadge } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `count` | `number` | 否 | 命中的知识条数 |
| `hasTrace` | `boolean` | 否 | 是否存在可查看的溯源记录（trace_id 非空） |
| `matched` | `boolean` | 否 | 是否命中知识库；不传时按 count > 0 判定 |
| `onOpen` | `() => void` | 否 | 点击徽标或溯源入口 |
| `class` | `string` | 否 |  |
