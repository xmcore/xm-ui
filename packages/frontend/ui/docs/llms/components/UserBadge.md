# UserBadge

- 分类：其他组件
- 源码：`src/components/UserBadge.tsx`

```ts
import { UserBadge } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `avatar` | `string \| null` | 否 | 头像图片 URL（若为空则自动通过 userId 或 name 衍生官方预设头像） |
| `userId` | `string \| null` | 否 | 用户唯一标识或种子（用于生成稳定的预设头像） |
| `name` | `string \| null` | 否 | 用户名称 / 昵称 |
| `meta` | `string \| JSX.Element \| null` | 否 | 辅助副标题信息（如工号、@username、邮箱等） |
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg' \| number` | 否 | 尺寸档位：'xs'(20px) \| 'sm'(28px) \| 'md'(36px) \| 'lg'(44px) 或像素数值，默认 'sm' |
| `shape` | `'circle' \| 'square'` | 否 | 头像形状，默认 'circle' |
| `showStatus` | `boolean` | 否 | 是否显示在线状态点 |
| `online` | `boolean` | 否 | 在线状态 |
| `isPro` | `boolean` | 否 | 是否 Pro 会员（金边标识） |
| `tooltip` | `boolean \| JSX.Element` | 否 | 是否开启悬浮放大与详情 Tooltip，默认 true |
| `class` | `string` | 否 | 根容器额外 class |
| `nameClass` | `string` | 否 | 名称文字 class |
| `metaClass` | `string` | 否 | 次要信息 class |
