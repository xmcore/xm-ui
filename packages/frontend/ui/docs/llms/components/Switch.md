# Switch

- 分类：表单输入
- 源码：`src/components/Switch.tsx`

```ts
import { Switch } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `value` | `boolean \| (() => boolean)` | 否 |  |
| `checked` | `boolean \| (() => boolean)` | 否 |  |
| `onChange` | `(checked: boolean) => void` | 否 |  |
| `label` | `string \| JSX.Element` | 否 |  |
| `description` | `string \| JSX.Element` | 否 |  |
| `disabled` | `boolean` | 否 |  |
| `class` | `string` | 否 |  |
| `glass` | `boolean` | 否 | 是否开启毛玻璃透光玻璃模式 (Glassmorphism)，默认自动继承父级 Context |
| `showTrackIcons` | `boolean` | 否 | 轨道内是否显示开/关 图标，默认 true |
| `thumbIcon` | `boolean` | 否 | 滑块内部是否显示当前状态图标（开启/关闭图标），增强视觉感知 |
| `showThumbIcon` | `boolean` | 否 |  |
| `checkedChildren` | `string \| JSX.Element` | 否 | 轨道内开启时的文字 |
| `unCheckedChildren` | `string \| JSX.Element` | 否 | 轨道内关闭时的文字 |
| `activeIcon` | `string \| JSX.Element` | 否 | 自定义开启时的图标（支持 UnoCSS 图标类名如 'i-carbon-bot' 或 JSX.Element） |
| `inactiveIcon` | `string \| JSX.Element` | 否 | 自定义关闭时的图标（支持 UnoCSS 图标类名如 'i-carbon-user' 或 JSX.Element） |
| `confirmTitle` | `string \| JSX.Element` | 否 | 无 label/description 时建议传入，供读屏（如表格内仅开关） |
| `confirmDescription` | `string \| JSX.Element` | 否 |  |
| `confirmOkText` | `string` | 否 |  |
| `confirmCancelText` | `string` | 否 |  |
| `confirmOkVariant` | `'primary' \| 'danger' \| 'warning'` | 否 |  |
| `confirmPlacement` | `'auto' \| 'top' \| 'bottom' \| 'left' \| 'right' \| 'topRight' \| 'topLeft' \| 'bottomRight' \| 'bottomLeft'` | 否 |  |
| `confirmCloseTitle` | `string \| JSX.Element` | 否 |  |
| `confirmCloseDescription` | `string \| JSX.Element` | 否 |  |
| `confirmCloseOkText` | `string` | 否 |  |
| `confirmCloseCancelText` | `string` | 否 |  |
| `confirmCloseOkVariant` | `'primary' \| 'danger' \| 'warning'` | 否 |  |
| `confirmBoth` | `boolean` | 否 | 是否无论开启还是关闭均触发二次确认 |
| `brandColor` | `string` | 否 | 激活时的品牌主色（优先于 CSS 变量生效） |
| `fallback` | `JSX.Element` | 否 |  |
| `children` | `JSX.Element` | 否 |  |
