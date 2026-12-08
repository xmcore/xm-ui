# AvatarSlotGroup

- 分类：通用基础
- 源码：`src/components/AvatarSlotGroup/types.ts`

```ts
import { AvatarSlotGroup } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `items` | `AvatarSlotGroupItem[]` | 否 | 结构化数据源 |
| `wxids` | `string \| string[]` | 否 | 快捷 wxid / 标识符列表（支持逗号分隔字符串或数组） |
| `names` | `string \| string[]` | 否 | 快捷名称列表（支持逗号分隔字符串或数组） |
| `resolveAvatar` | `(key: string, item?: AvatarSlotGroupItem) => string` | 否 | 自定义头像解析函数 |
| `emptyText` | `string` | 否 | 空态主提示文案，默认“选择好友绑定 (可多选)” |
| `emptyIcon` | `string` | 否 | 空态图标，默认 "i-carbon-user-follow" |
| `onClick` | `() => void` | 否 | 点击头像胶囊或空态按钮时触发（打开选择弹窗） |
| `onEdit` | `() => void` | 否 | 兼容别名回调（打开选择弹窗） |
| `size` | `'2xs' \| 'xs' \| 'sm' \| 'md' \| 'lg' \| number` | 否 | 尺寸阶梯：'2xs'(20px) \| 'xs'(24px) \| 'sm'(32px, 标配) \| 'md'(40px) \| 'lg'(48px) \| number(自定义像素)，默认 'sm' |
| `height` | `number \| string` | 否 | 显式外层卡槽高度（如 32, '32px', 'h-8'），内部头像与间距自动自适应垂直对齐 |
| `max` | `number` | 否 | 最大展示头像数，超出显示 +N，默认 4 |
| `readOnly` | `boolean` | 否 | 是否只读或禁用交互 |
| `disabled` | `boolean` | 否 |  |
| `class` | `string` | 否 | 容器额外样式类名 |
| `tooltip` | `string` | 否 | 悬浮提示文案（空态作为备用提示，选中态默认悬浮各成员头像独立显示名称） |
| `emptyTooltip` | `string` | 否 | 空态悬浮提示文案，默认优先使用 tooltip 或 emptyText 或“点击去配置成员” |
| `showEmptyText` | `boolean` | 否 | 是否强制在空态时展示文字按钮（默认 false：极简纯图标头像占位胶囊） |
| `bare` | `boolean` | 否 | 无底衬模式：透明背景、无边框，叠在彩色舱位上时使用 |
