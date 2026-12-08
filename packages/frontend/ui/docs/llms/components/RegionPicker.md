# RegionPicker

- 分类：表单输入
- 源码：`src/components/RegionPicker/types.ts`

```ts
import { RegionPicker } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `value` | `string` | 否 | 当前选中的完整路径或最终代码 |
| `onChange` | `(code: string, name: string, path: RegionNode[]) => void` | 否 | 选中回调：返回代码、名称及完整路径 |
| `maxLevel` | `number` | 否 | 可选：最大深度，默认 5 |
| `placeholder` | `string` | 否 | 占位符 |
| `size` | `'sm' \| 'md' \| 'lg'` | 否 | 按钮尺寸：'sm' \| 'md' \| 'lg'，默认 'md' |
| `variant` | `'light' \| 'dark' \| 'glass'` | 否 | 视觉风格：'light' \| 'dark' \| 'glass' |
| `clearable` | `boolean` | 否 | 是否显示清除按钮 |
| `inline` | `boolean` | 否 | 是否内嵌显示（不使用下拉框） |
| `prompt` | `string` | 否 | 内置提示标签（如“地区:”），显示在值之前，用于紧凑布局 |
| `changeOnSelect` | `boolean` | 否 | 是否在每次选择（即使非叶子节点）时都触发 onChange |
