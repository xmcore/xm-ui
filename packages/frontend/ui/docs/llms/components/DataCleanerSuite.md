# DataCleanerSuite

- 分类：其他组件
- 源码：`src/components/DataCleaner/DataCleanerSuite.tsx`

```ts
import { DataCleanerSuite } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `initialText` | `string` | 否 |  |
| `onConvertAmount` | `(val: string) => Promise<string>` | 否 |  |
| `onCleanPhones` | `(text: string, mask: boolean) => Promise<{ items: string[]; total: number }>` | 否 |  |
