# Empty

- 分类：数据展示
- 源码：`src/components/Empty.tsx`

```ts
import { Empty } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `description` | `JSX.Element` | 否 |  |
| `subtitle` | `JSX.Element` | 否 |  |
| `icon` | `string` | 否 |  |
| `iconClass` | `string` | 否 | 自定义图标额外类名（如颜色、间距等） |
| `spinning` | `boolean` | 否 | 是否开启图标动态旋转加载动效 |
| `class` | `string` | 否 |  |
| `compact` | `boolean` | 否 | 卡片/表格内嵌时缩小图标与留白，避免「空状态占半屏」 |
| `tone` | `'default' \| 'positive'` | 否 | 正向提示（如「一切正常」），图标与主文案使用成功色系 |
| `children` | `JSX.Element` | 否 | 底部操作插槽 |
| `onClick` | `(e: MouseEvent) => void` | 否 | 整块占位区域点击回调函数（支持直接点击唤起业务行为） |
| `glass` | `boolean` | 否 | 只覆盖这一处。不传则跟随 setXmSurface / useGlass() |
