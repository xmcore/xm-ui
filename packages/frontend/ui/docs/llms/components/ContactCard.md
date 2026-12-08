# ContactCard

- 分类：其他组件
- 源码：`src/components/ContactCard.tsx`

```ts
import { ContactCard } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `avatar` | `string` | 否 | 头像 URL |
| `name` | `string` | 是 | 名字/昵称 |
| `remark` | `string` | 否 | 备注信息，展示在名字下方 |
| `cornerBadge` | `ContactCardCornerBadge \| JSX.Element` | 否 | 左上角常驻状态/类型徽标（例如企微「内部」/「外部」） |
| `isGroup` | `boolean` | 否 | 是否是群组，用于展示默认头像 |
| `selected` | `boolean` | 否 | 是否被选中 |
| `showCheckbox` | `boolean` | 否 | 是否显示 Checkbox 勾选框 |
| `onCheckboxChange` | `(checked: boolean) => void` | 否 | Checkbox 改变回调 |
| `onClick` | `(e: MouseEvent) => void` | 否 | 卡片点击事件 |
| `footer` | `JSX.Element` | 否 | 底部静态显示的自定义内容（例如状态、标签） |
| `hoverContent` | `JSX.Element` | 否 | 鼠标悬浮时才显示的内容（如动作按钮栏） |
| `class` | `string` | 否 | 自定义 class |
| `disabled` | `boolean` | 否 | 是否禁用 |
| `onPointerDown` | `(e: PointerEvent) => void` | 否 | 拖拽多选相关的指针事件处理器 |
| `onPointerEnter` | `(e: PointerEvent) => void` | 否 |  |
| `glass` | `boolean` | 否 | 是否使用 Glassmorphism 毛玻璃透明卡片模式 |
