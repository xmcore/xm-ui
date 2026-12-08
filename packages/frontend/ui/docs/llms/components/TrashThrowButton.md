# TrashThrowButton

- 分类：其他组件
- 源码：`src/components/trashThrowTypes.ts`

```ts
import { TrashThrowButton } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `label` | `string` | 否 | 按钮显示文案（icon 模式下仅作 aria-label 与 title） |
| `targetSelector` | `string` | 否 | 目标元素选择器（如 "#card-1"），优先级低于 targetEl |
| `targetEl` | `HTMLElement \| (() => HTMLElement \| undefined)` | 否 | 直接传入目标 DOM 元素引用 |
| `fallbackGhostText` | `string` | 否 | 若未找到目标 DOM，用于生成默认飞入胶囊的标签文字 |
| `variant` | `'icon' \| 'pill' \| 'soft'` | 否 | 按钮形态：icon（纯图标按钮）\| pill（胶囊按钮）\| soft（浅红柔和按钮） |
| `size` | `'sm' \| 'md' \| 'lg'` | 否 | 尺寸，默认锁定 sm |
| `duration` | `number` | 否 | 抛物线飞行时长（毫秒），默认 540 |
| `arcHeight` | `number` | 否 | 抛物线拱起高度（像素），默认 72 |
| `confirmTitle` | `string` | 否 | 可选气泡二次确认标题；传入时点击先弹 Popconfirm，确认后执行投掷入桶动画 |
| `confirmDescription` | `string` | 否 | 二次确认描述 |
| `disabled` | `boolean` | 否 | 是否禁用 |
| `onClick` | `(e: MouseEvent) => void` | 否 | 点击时立即触发（动画开始前） |
| `onDelete` | `() => void \| Promise<void>` | 否 | 元素投入垃圾桶瞬间触发（推荐在此执行实际数据删除） |
| `class` | `string` | 否 | 额外类名 |
| `children` | `JSX.Element` | 否 | 自定义内容 |
