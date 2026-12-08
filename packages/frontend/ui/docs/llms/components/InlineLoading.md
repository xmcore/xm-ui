# InlineLoading

- 分类：其他组件
- 源码：`src/components/InlineLoading.tsx`

```ts
import { InlineLoading } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `message` | `string \| JSX.Element` | 否 | 主文案 |
| `statusText` | `string \| JSX.Element` | 否 | 兼容历史属性 |
| `description` | `string \| JSX.Element` | 否 | 次要说明（小号、次色） |
| `variant` | `InlineLoadingVariant` | 否 | 配色：brand 跟随全局品牌色；info 蓝；neutral 灰 |
| `appearance` | `InlineLoadingAppearance` | 否 | strip：顶通横条；card：圆角边框块；plain：无边无底色，仅排版 |
| `layout` | `InlineLoadingLayout` | 否 | inline：图标与文案横排；stacked：图标在上（适合无限滚动尾部） |
| `compact` | `boolean` | 否 | 缩小留白（列表内嵌） |
| `spinning` | `boolean` | 否 | 是否显示转圈（默认真） |
| `iconClass` | `string` | 否 | 覆盖左侧/上方转圈图标类名（需自带 animate-spin 如需旋转） |
| `extra` | `JSX.Element` | 否 | 右侧区域（如统计数字），与主区两端对齐 |
| `pulse` | `boolean` | 否 | 主文案是否脉动（强调进行中） |
