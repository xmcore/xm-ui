# ContactPreview

- 分类：其他组件
- 源码：`src/components/ContactPreview.tsx`

```ts
import { ContactPreview } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `title` | `string` | 否 |  |
| `subtitle` | `string` | 否 |  |
| `items` | `ContactPreviewItem[]` | 否 | 预览列表 |
| `locked` | `boolean` | 否 | 是否锁定（显示模糊遮罩） |
| `onUnlock` | `() => void` | 否 | 点击解锁/升级的回调 |
| `unlockText` | `string` | 否 | 按钮文字 |
| `class` | `string` | 否 |  |
