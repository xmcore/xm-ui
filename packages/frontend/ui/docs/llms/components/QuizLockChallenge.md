# QuizLockChallenge

- 分类：其他组件
- 源码：`src/components/QuizLockChallenge.tsx`

```ts
import { QuizLockChallenge } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `quizType` | `QuizLockType` | 是 | 题型：脑筋急转弯 / 古诗词 / 任意学科 |
| `subjectTag` | `string` | 否 | 学科或分类标签（如 物理 / 唐诗 / 脑筋急转弯） |
| `targetItemName` | `string` | 是 | 目标摆件名称 |
| `prompt` | `string` | 是 | 题干内容 |
| `options` | `string[]` | 否 | 可选选择题选项 |
| `timeLimitSec` | `number` | 否 | 限时秒数（0 表示不限时） |
| `submitting` | `boolean` | 否 | 提交中状态 |
| `resultState` | `'idle' \| 'success' \| 'failed' \| 'timeout'` | 否 | 外部校验结果反馈 |
| `feedbackMessage` | `string` | 否 | 反馈说明 |
| `onSubmitAnswer` | `(answer: string, elapsedMs: number) => void` | 是 | 提交答案回调 |
| `onCancel` | `() => void` | 否 | 放弃/关闭回调 |
