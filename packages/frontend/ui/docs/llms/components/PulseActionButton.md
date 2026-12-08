# PulseActionButton

- 分类：其他组件
- 源码：`src/components/PulseActionButton.tsx`

```ts
import { PulseActionButton } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `label` | `string` | 否 | 按钮文案 |
| `effect` | `PulseActionEffect` | 否 | 动效变体：cardiac（心律脉冲）\| equalizer（均衡器声浪）\| radar（雷达波纹）\| vinyl（黑胶旋动） |
| `active` | `boolean` | 否 | 是否处于激活态 |
| `icon` | `string` | 否 | 图标类名（如 i-carbon-favorite-filled、i-carbon-music） |
| `count` | `number \| string` | 否 | 可选数字角标/计数 |
| `size` | `'sm' \| 'md' \| 'lg'` | 否 | 尺寸，默认 sm |
| `themeColor` | `string` | 否 | 自定义主题色，默认使用 var(--brand) |
| `onClick` | `(e: MouseEvent) => void` | 否 | 点击回调 |
| `disabled` | `boolean` | 否 | 禁用状态 |
| `class` | `string` | 否 | 自定义类名 |
| `children` | `JSX.Element` | 否 | 自定义内容 |
