# ResizableThreeColumn

- 分类：其他组件
- 源码：`src/components/ResizableSplit.tsx`

```ts
import { ResizableThreeColumn } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `left` | `JSX.Element` | 是 | 左侧栏内容 |
| `center` | `JSX.Element` | 是 | 中间主工作区内容（自适应剩余宽度） |
| `right` | `JSX.Element` | 否 | 右侧栏内容 |
| `showRight` | `boolean` | 否 | 是否显示右侧栏（默认 true） |
| `showLeft` | `boolean` | 否 | 是否显示左侧栏（默认 true） |
| `defaultLeftWidth` | `number` | 否 | 左侧栏默认宽度（默认 216px） |
| `minLeftWidth` | `number` | 否 |  |
| `maxLeftWidth` | `number` | 否 |  |
| `defaultRightWidth` | `number` | 否 | 右侧栏默认宽度（默认 320px） |
| `minRightWidth` | `number` | 否 |  |
| `maxRightWidth` | `number` | 否 |  |
| `storageKey` | `string` | 否 | 本地持久化记忆 key（传入后自动记住用户拖拽后的左右列宽） |
| `class` | `string` | 否 |  |
