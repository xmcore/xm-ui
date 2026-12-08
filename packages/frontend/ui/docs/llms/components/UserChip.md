# UserChip

- 分类：其他组件
- 源码：`src/components/UserChip.tsx`

```ts
import { UserChip } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `avatar` | `string` | 否 | 头像图片 URL |
| `name` | `string` | 是 | 姓名/昵称 |
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg' \| number` | 否 | 尺寸档位：预设或像素数 |
| `shape` | `'circle' \| 'square'` | 否 | 头像形状 |
| `active` | `boolean` | 否 | 是否处于选中/激活状态 |
| `disabled` | `boolean` | 否 | 是否禁用 |
| `showStatus` | `boolean` | 否 | 是否显示在线状态点 |
| `online` | `boolean` | 否 | 在线状态 |
| `isPro` | `boolean` | 否 | 是否 Pro 会员 |
| `meta` | `string \| JSX.Element` | 否 | 附加辅助信息（如部门、ID） |
| `showCheck` | `boolean` | 否 | 是否在选中状态时在右侧展示勾选标记，默认 true |
