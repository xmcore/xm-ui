# Tabs

- 分类：导航布局
- 源码：`src/components/Tabs.tsx`

```ts
import { Tabs } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `items` | `TabItem[]` | 是 |  |
| `activeKey` | `string` | 否 |  |
| `defaultActiveKey` | `string` | 否 |  |
| `onChange` | `(key: string) => void` | 否 |  |
| `variant` | `'line' \| 'pills' \| 'solid' \| 'glass' \| 'capsule'` | 否 |  |
| `size` | `'sm' \| 'md'` | 否 |  |
| `class` | `string` | 否 |  |
| `tabButtonClass` | `string` | 否 | 追加到每个 Tab 按钮的 class（用于小屏压缩字号、内边距等） |
| `tabListClass` | `string` | 否 | 追加到 Tab 列表容器的 class（用于移除边框、背景等） |
| `contentClass` | `string` | 否 | 追加到 Tab 内容面板容器的 class（用于调整间距等） |
| `opaque` | `boolean` | 否 | solid 模式下是否使用原版实心不透明背景，默认 false (使用通透半透明) |
| `keepAlive` | `boolean` | 否 | 全局保活模式：仅隐藏不卸载已访问的 Tab 面板，保留滚动、输入与组件状态，实现零重载瞬间切换 |
| `storageKey` | `string` | 否 | 可选：自定义持久化 Storage Key（缺省时自动根据当前页面路由与 Tabs 集合签名生成唯一键） |
| `persist` | `boolean` | 否 | 是否自动记忆/持久化选中的 Tab，刷新/重启或切换页面后自动恢复，默认 true |
