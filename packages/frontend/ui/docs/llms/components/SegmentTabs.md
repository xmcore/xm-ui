# SegmentTabs

- 分类：导航布局
- 源码：`src/components/SegmentTabs.tsx`

```ts
import { SegmentTabs } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `options` | `SegmentTabsOption<T>[]` | 是 |  |
| `value` | `T` | 是 |  |
| `onChange` | `(next: T) => void` | 是 |  |
| `class` | `string` | 否 |  |
| `size` | `'xs' \| 'sm' \| 'md'` | 否 |  |
| `storageKey` | `string` | 否 | 可选：自定义持久化 Storage Key（缺省时自动根据当前页面路由与 Options 集合签名生成唯一键） |
| `persist` | `boolean` | 否 | 是否自动记忆/持久化选中的 Tab，刷新/重启或切换页面后自动恢复，默认 true |
