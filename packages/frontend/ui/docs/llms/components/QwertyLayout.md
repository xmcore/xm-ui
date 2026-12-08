# QwertyLayout

- 分类：其他组件
- 源码：`src/components/keyboardQwerty.tsx`

```ts
import { QwertyLayout } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `altLayout` | `'normal' \| 'symbol' \| 'more'` | 是 |  |
| `isUpper` | `boolean` | 是 |  |
| `enterText` | `string` | 是 |  |
| `handleKeyClick` | `(key: string, e?: MouseEvent) => void` | 是 |  |
| `getKeyClass` | `(key: string, disabled?: boolean) => string` | 是 |  |
| `getKeyStyle` | `(key: string) => JSX.CSSProperties \| undefined` | 是 |  |
