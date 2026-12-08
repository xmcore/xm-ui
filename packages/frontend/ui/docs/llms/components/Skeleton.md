# Skeleton

- 分类：数据展示
- 源码：`src/components/Skeleton.tsx`

```ts
import { Skeleton } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `type` | `SkeletonType` | 否 | 骨架形态：基础块 (text/title/avatar/card/paragraph) 或复合预设 (list/detail/page) |
| `rows` | `number` | 否 | 段落或列表条目数，默认 3 |
| `active` | `boolean` | 否 | 是否开启动效，默认 true |
| `shimmer` | `boolean` | 否 | 是否使用平滑扫光 Shimmer 动效（false 时回退脉冲呼吸），默认 true |
| `paragraph` | `boolean \| { rows?: number }` | 否 | 兼容常见 paragraph 对象传参 |
