# ModelDownloadCard

- 分类：其他组件
- 源码：`src/components/Translate/ModelDownloadCard.tsx`

```ts
import { ModelDownloadCard } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `code` | `string` | 是 |  |
| `name` | `string` | 是 |  |
| `engine` | `string` | 是 |  |
| `description` | `string` | 是 |  |
| `bytes` | `number` | 是 |  |
| `languages` | `string[]` | 是 |  |
| `state` | `'installed' \| 'not_installed' \| 'downloading'` | 是 |  |
| `recommended` | `boolean` | 否 |  |
| `progressPercent` | `number` | 否 |  |
| `progressMessage` | `string` | 否 |  |
| `onInstall` | `(code: string) => void` | 是 |  |
| `onRemove` | `(code: string) => void` | 是 |  |
