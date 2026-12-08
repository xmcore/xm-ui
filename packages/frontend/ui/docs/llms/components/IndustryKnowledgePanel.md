# IndustryKnowledgePanel

- 分类：其他组件
- 源码：`src/components/IndustryKnowledgePanel.tsx`

```ts
import { IndustryKnowledgePanel } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `profiles` | `IndustryKnowledgeProfile[]` | 是 | 可选行业列表 |
| `activeId` | `string` | 是 | 当前选中的行业 ID |
| `onSelectProfile` | `(id: string) => void` | 否 | 切换行业回调 |
| `onSaveProfile` | `(profile: IndustryKnowledgeProfile) => void` | 否 | 保存行业人设与知识库变更 |
| `saving` | `boolean` | 否 | 是否处于云端同步/保存中 |
| `title` | `string` | 否 | 顶部标题 |
| `class` | `string` | 否 |  |
