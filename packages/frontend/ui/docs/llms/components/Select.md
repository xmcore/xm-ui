# Select

- 分类：表单输入
- 源码：`src/components/Select.tsx`

```ts
import { Select } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `options` | `(SelectOption \| string \| number)[]` | 是 |  |
| `value` | `string` | 否 |  |
| `onChange` | `(value: string) => void` | 否 |  |
| `placeholder` | `string` | 否 |  |
| `label` | `string` | 否 |  |
| `error` | `string` | 否 |  |
| `disabled` | `boolean` | 否 |  |
| `class` | `string` | 否 |  |
| `triggerClass` | `string` | 否 |  |
| `searchable` | `boolean` | 否 |  |
| `searchPlaceholder` | `string` | 否 |  |
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg'` | 否 |  |
| `prefixIcon` | `string` | 否 |  |
| `clearable` | `boolean` | 否 |  |
| `prompt` | `string` | 否 |  |
| `style` | `JSX.CSSProperties` | 否 |  |
| `onSearch` | `(query: string) => void` | 否 |  |
| `loadOptions` | `(query?: string) => Promise<SelectOption[]>` | 否 |  |
| `glass` | `boolean` | 否 |  |
| `onRefresh` | `() => void` | 否 |  |
| `refreshing` | `boolean` | 否 |  |
| `refreshTooltip` | `string` | 否 |  |
| `suffix` | `JSX.Element` | 否 | 触发器右侧自定义后缀（与刷新、清除、箭头同排；点击不触发展开/收起） |
| `onLoadMore` | `() => void` | 否 |  |
| `loadingMore` | `boolean` | 否 |  |
| `hasMore` | `boolean` | 否 |  |
| `triggerMinWidth` | `number \| 'options' \| false` | 否 | 触发器最小宽度。默认不按选项文案撑开。传入数字时作为下限，且不超过父槽。style 里的 width / min-width / max-width / flex 优先 |
