# BookReaderViewer

- 分类：其他组件
- 源码：`src/components/BookReader/BookReaderViewer.tsx`

```ts
import { BookReaderViewer } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `title` | `string` | 否 |  |
| `content` | `string` | 是 |  |
| `chapters` | `BookChapterItem[]` | 否 |  |
| `totalWords` | `number` | 否 |  |
| `onOpenLocalBook` | `() => void` | 否 |  |
| `onLoadFromEditor` | `() => void` | 否 |  |
| `onTypeset` | `() => void` | 否 |  |
| `onSelectChapter` | `(lineNo: number) => void` | 否 |  |
| `isPro` | `boolean` | 否 |  |
| `onUpgradePro` | `() => void` | 否 |  |
