# SkillStoreModal

- 分类：其他组件
- 源码：`src/components/SkillStoreModal/types.ts`

```ts
import { SkillStoreModal } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `isOpen` | `boolean` | 是 |  |
| `onClose` | `() => void` | 是 |  |
| `skills` | `SkillItem[]` | 否 |  |
| `enabledSkillIds` | `string[]` | 否 |  |
| `onSkillsChange` | `(skills: SkillItem[]) => void` | 否 |  |
| `onSkillToggle` | `(skillId: string, enabled: boolean) => void` | 否 |  |
| `onSkillImport` | `(skill: SkillItem) => void` | 否 |  |
| `industryName` | `string` | 否 |  |
