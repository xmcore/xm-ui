# VersionSelector

- 分类：其他组件
- 源码：`src/components/VersionSelector.tsx`

```ts
import { VersionSelector } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `versions` | `VersionItem[]` | 是 | 全部可用版本，按期望顺序排列（建议最新在前） |
| `value` | `string` | 是 | 当前选中版本号 |
| `onChange` | `(version: string) => void` | 是 | 版本切换回调 |
| `label` | `string` | 否 | 触发器前缀文案，默认「版本」 |
| `size` | `'xs' \| 'sm' \| 'md'` | 否 | 尺寸，默认 sm |
| `class` | `string` | 否 |  |
