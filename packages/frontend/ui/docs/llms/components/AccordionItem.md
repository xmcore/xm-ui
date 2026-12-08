# AccordionItem

- 分类：其他组件
- 源码：`src/components/Accordion.tsx`

```ts
import { AccordionItem } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `key` | `string` | 是 | 唯一 key |
| `header` | `JSX.Element \| ((active: boolean) => JSX.Element)` | 是 | 头部内容，支持传渲染函数获取激活状态 |
| `extra` | `JSX.Element` | 否 | 右侧扩展操作区（点击不会触发折叠切换） |
| `expandIcon` | `JSX.Element \| ((active: boolean) => JSX.Element)` | 否 | 自定义展开/折叠图标 |
| `disabled` | `boolean` | 否 | 禁用展开 |
| `class` | `string` | 否 | 根节点 class |
| `headerClass` | `string` | 否 | 头部容器 class |
| `contentClass` | `string` | 否 | 内容面板 class |
| `children` | `JSX.Element` | 否 |  |
