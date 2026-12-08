# KeepAliveView

- 分类：导航布局
- 源码：`src/components/KeepAlive/types.ts`

```ts
import { KeepAliveView } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `activeKey` | `K` | 是 | 当前激活视图的 Key |
| `views` | `Record<K, () => JSX.Element>` | 是 | 视图懒加载工厂函数字典：只有在对应的 Key 首次被激活时才调用工厂创建，彻底消除启动期全量 DOM 挂载消耗 |
| `class` | `string` | 否 | 外层容器 Class 类名 |
| `style` | `JSX.CSSProperties \| string` | 否 | 外层容器内联样式 |
| `fallback` | `JSX.Element` | 否 | 当 activeKey 未匹配任何视图时的兜底呈现 |
| `viewClass` | `string \| ((key: K, isActive: boolean) => string)` | 否 | 每个保活视图包裹层的自定义类名函数或固定字符串 |
| `onActiveChange` | `(key: K) => void` | 否 | 激活状态改变回调 |
