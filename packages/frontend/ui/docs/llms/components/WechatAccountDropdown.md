# WechatAccountDropdown

- 分类：其他组件
- 源码：`src/components/WechatAccountDropdown.types.ts`

```ts
import { WechatAccountDropdown } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `name` | `string` | 否 | 当前选中的昵称/名称（数据驱动模式下若未传，则自动从 options[value] 推导） |
| `avatar` | `string` | 否 | 当前选中的头像 URL（数据驱动模式下若未传，则自动从 options[value] 推导） |
| `label` | `string` | 否 | 前缀标签（例如 "当前微信:"，不传则不显示） |
| `online` | `boolean` | 否 | 是否在线（控制在线微点） |
| `block` | `boolean` | 否 | 是否自适应铺满父容器宽度 (block 模式) |
| `class` | `string` | 否 | 触发器额外 class |
| `panelClass` | `string` | 否 | 下拉浮层面板额外 class（默认 w-64） |
| `align` | `'left' \| 'right' \| 'center'` | 否 | 对齐方式，默认 'right' |
| `group` | `string` | 否 | 互斥组，默认 'global-header-dropdowns' |
| `title` | `string` | 否 | 提示文案 |
| `disabled` | `boolean` | 否 | 是否禁用 |
| `open` | `boolean` | 否 | 是否展开（受控） |
| `defaultOpen` | `boolean` | 否 | 默认展开（非受控） |
| `onOpenChange` | `(open: boolean) => void` | 否 | 展开状态变更回调 |
| `value` | `string` | 否 | 当前选中的账号 ID / value（受控） |
| `options` | `WechatAccountOption[]` | 否 | 账号列表选项 |
| `onChange` | `(value: string, item: WechatAccountOption) => void` | 否 | 切换账号回调 |
| `panelTitle` | `string` | 否 | 浮层顶部标题，默认 '切换微信账号' |
| `allowAll` | `boolean` | 否 | 是否显示全部微信选项（适合统计报表等合并大盘场景） |
| `allLabel` | `string` | 否 | 全部微信文案，默认 '全部微信 (合并统计)' |
| `allValue` | `string` | 否 | 全部微信对应的值，默认 'all' |
| `allIcon` | `JSX.Element` | 否 | 全部微信专属图标，默认 i-carbon-user-multiple 图标 |
| `searchable` | `boolean` | 否 | 是否启用快速搜索过滤 |
| `searchPlaceholder` | `string` | 否 | 搜索占位符 |
| `emptyText` | `string` | 否 | 列表为空时的提示文案，默认 '暂无已检测的微信实例' |
| `children` | `JSX.Element \| ((ctx: { close: () => void }) => JSX.Element)` | 否 | 核心业务 Slot 插槽：若传入则使用自定义 Slot，未传入则使用默认数据驱动面板 |
| `renderAccountAvatar` | `(ctx: { size: number name: string src?: string \| null online?: boolean showStatus?: boolean }) => JSX.Element` | 否 | 账户级头像自定义渲染 |
