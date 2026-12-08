# PhonePreviewFrame

- 分类：其他组件
- 源码：`src/components/PhonePreviewFrame.tsx`

```ts
import { PhonePreviewFrame } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `children` | `JSX.Element` | 否 |  |
| `class` | `string` | 否 |  |
| `time` | `string` | 否 | 状态栏时间。不传则用打开这一刻的时分，避免预览区跟着秒针刷新。 |
