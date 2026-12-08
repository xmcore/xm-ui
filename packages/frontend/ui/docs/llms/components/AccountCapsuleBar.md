# AccountCapsuleBar

- 分类：其他组件
- 源码：`src/components/AccountCapsuleBar.tsx`

```ts
import { AccountCapsuleBar } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `accounts` | `AccountCapsuleItem[] \| Accessor<AccountCapsuleItem[]>` | 是 | 账号列表（支持纯数组或 Accessor） |
| `selectedId` | `string \| Accessor<string>` | 是 | 当前选中的账号 ID（支持字符串或 Accessor，默认 'all' 表示全部） |
| `onSelect` | `(id: string, item?: AccountCapsuleItem) => void` | 是 | 选中切换回调函数 |
| `allCount` | `number \| Accessor<number>` | 否 | 全部账号的角标数量（若不传则自动统计 accounts 中所有 count 之和） |
| `allLabel` | `string` | 否 | “全部账号”胶囊显示的名称，默认为“全部账号” |
| `allIcon` | `string` | 否 | “全部账号”胶囊的前置图标，默认为 'i-carbon-grid' |
| `showAll` | `boolean` | 否 | 是否渲染“全部账号”胶囊，默认为 true |
| `expandable` | `boolean` | 否 | 是否支持单行滚动 ⇄ 多行网格展开，默认为 true |
| `maxCapsuleWidth` | `number \| string` | 否 | 单个胶囊最大宽度，默认为 140 |
| `height` | `number` | 否 | 胶囊高度，默认为 26 |
| `class` | `string` | 否 | 外层容器自定义 class |
