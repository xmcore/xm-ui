# PullToRefresh

- 分类：其他组件
- 源码：`src/components/PullToRefresh.tsx`

```ts
import { PullToRefresh } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `onRefresh` | `() => Promise<void> \| void` | 否 | 触发刷新回调；不传则为纯下拉回弹彩蛋模式 |
| `refreshing` | `boolean` | 否 | 外部受控刷新中状态 |
| `disabled` | `boolean` | 否 | 是否禁用下拉 |
| `threshold` | `number` | 否 | 触发阈值（px），默认 72 |
| `maxPull` | `number` | 否 | 最大阻尼下拉距离（px），默认 140 |
| `headHeight` | `number` | 否 | 刷新中停留高度（px），默认 64 |
| `doneDuration` | `number` | 否 | 刷新完成后“刷新完成”态停留时长（ms），默认 360 |
| `enableMouseDrag` | `boolean` | 否 | 是否允许桌面端鼠标左键拖拽，默认 false |
| `keepHeaderMounted` | `boolean` | 否 | 是否在收起态保持头部挂载；默认 false（收起时卸载以节省视频/宠物动画性能） |
| `renderHeader` | `(state: PullToRefreshState) => JSX.Element` | 否 | 自定义头部渲染插槽（支持图片、视频、文字、组件、宠物等任意形态） |
| `pullingText` | `string` | 否 |  |
| `readyText` | `string` | 否 |  |
| `refreshingText` | `string` | 否 |  |
| `doneText` | `string` | 否 |  |
| `class` | `string` | 否 |  |
| `headerClass` | `string` | 否 |  |
| `contentClass` | `string` | 否 |  |
| `children` | `JSX.Element` | 否 |  |
