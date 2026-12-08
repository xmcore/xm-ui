# CurveOptionPopover

- 分类：其他组件
- 源码：`src/components/CurveOptionPopover.tsx`

```ts
import { CurveOptionPopover } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `options` | `ReadonlyArray<CurveOptionItem<T>>` | 是 |  |
| `value` | `T` | 否 |  |
| `onChange` | `(val: T) => void` | 否 |  |
| `children` | `JSX.Element` | 是 |  |
| `open` | `boolean` | 否 |  |
| `onOpenChange` | `(open: boolean) => void` | 否 |  |
| `colors` | `string[]` | 否 |  |
| `columns` | `number` | 否 |  |
| `isMobile` | `boolean` | 否 |  |
| `compact` | `boolean` | 否 |  |
| `width` | `string` | 否 |  |
| `maxHeight` | `string` | 否 |  |
| `headerSlot` | `JSX.Element` | 否 |  |
| `footerSlot` | `JSX.Element` | 否 |  |
| `itemRender` | `(item: CurveOptionItem<T>, isSelected: () => boolean, onItemClick: () => void) => JSX.Element` | 否 |  |
| `closeOnChange` | `boolean` | 否 | 点击选项后是否自动关闭，默认 true。设为 false 时由调用方业务逻辑决定是否关闭 |
