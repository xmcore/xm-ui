# PageHeader

- 分类：其他组件
- 源码：`src/components/PageHeader.tsx`

```ts
import { PageHeader } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `showTitle` | `boolean` | 否 | 为 false 时不展示大标题与 icon（侧栏已高亮当前页名时使用） |
| `title` | `JSX.Element` | 否 | 页面主标题 |
| `icon` | `string` | 否 | 图标类名，例如 i-carbon-reply / i-carbon-flow-stream |
| `iconColor` | `string` | 否 | 图标颜色，默认使用 var(--brand) |
| `description` | `JSX.Element` | 否 | 页面副标题/业务功能描述 |
| `extra` | `JSX.Element` | 否 | 右侧自定义额外操作区 |
| `tabs` | `PageHeaderTabItem[]` | 否 | 可选：直接配置数据驱动场景切换 Tabs 胶囊组 |
| `activeTab` | `string` | 否 | 当前激活的 Tab ID |
| `onTabChange` | `(tabId: any) => void` | 否 | 切换 Tab 回调 |
| `tabsVariant` | `'neutral' \| 'brand'` | 否 | Tabs 场景切换外观风格变体： - 'neutral' (默认/推荐): 现代中性浮雕白卡风格（外层微灰卡槽 + 激活项纯白微投影高亮 + 品牌色图标点缀），与右侧操作区/分段开关主次分明，绝不撞色； - 'brand': 经典实心品牌色高亮（激活项全纯绿底白字）； |
| `tabsPosition` | `'left' \| 'right'` | 否 | Tabs 摆放对齐模式： - 'left': Tabs 紧跟左侧大标题之后固定停靠，右侧 Extra 按钮组独立靠右 (ml-auto)，杜绝因 Extra 动态显隐造成 Tabs 移位乱跳（强烈推荐）； - 'right' (默认): 经典模式，Tabs 与 Extra 打包成同排右侧组。 |
| `showDivider` | `boolean` | 否 | 是否在 Tabs 与 Extra 之间渲染垂直微分割线（默认在两者同时存在时自动开启） |
| `tabsStorageKey` | `string` | 否 | 可选：自定义持久化 Storage Key（缺省时自动根据当前页面路由与 Tabs 集合签名生成唯一键） |
| `persistTabs` | `boolean` | 否 | 是否自动记忆/持久化选中的 Tab，刷新/重启或切换页面后自动恢复，默认 true |
| `class` | `string` | 否 | 根容器自定义样式类名 |
| `sticky` | `boolean` | 否 | 是否启用粘性吸顶效果 |
| `stickyTop` | `string` | 否 | 吸顶偏移高度（默认 0px） |
| `stickyZIndex` | `number` | 否 | 吸顶层级（默认 15） |
| `tabsDense` | `boolean` | 否 | 多 Tab 窄屏：缩小胶囊左右内边距（如 320px 四 Tab） |
