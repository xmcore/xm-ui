# IconButton

- 分类：通用基础
- 源码：`src/components/iconButtonTypes.ts`

```ts
import { IconButton } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `icon` | `string` | 否 | UnoCSS 图标 class，如 'i-carbon-close' |
| `activeIcon` | `string` | 否 | 激活状态下的图标 class（当 active 为 true 且非 loading 时使用，如 'i-carbon-pause-filled'） |
| `customSrc` | `string` | 否 | 自定义图片/Logo URL (当不传 icon 时可以使用 customSrc 渲染自定义图片/Logo) |
| `customImageClass` | `string` | 否 | 自定义图片 class |
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg'` | 否 | 按钮容器尺寸规格 (默认 'md' 即 32x32px; 'sm' 为 28x28px; 'xs' 为 24x24px; 'lg' 为 40x40px) |
| `iconSize` | `string` | 否 | 图标尺寸 class (可选，若不传则自动匹配 size 规格) |
| `shape` | `'circle' \| 'square'` | 否 | 形状：'circle' (默认正圆 hover 背景) \| 'square' (圆角方块) |
| `variant` | `'ghost' \| 'soft' \| 'brand-soft' \| 'outline' \| 'solid' \| 'primary' \| 'secondary' \| 'glass'` | 否 | 基础外观变体：'ghost' (默认透明) \| 'soft' (浅灰底) \| 'brand-soft' (浅品牌色底+品牌色图标) \| 'outline' (浅底细边框) \| 'solid' (实心品牌色) \| 'primary' (品牌色实心) \| 'secondary' (卡片底色/主题边框) \| 'glass' (通透磨砂玻璃微质感) |
| `hoverStyle` | `'default' \| 'danger' \| 'glass' \| 'primary' \| 'brand' \| 'success'` | 否 | 悬浮风格 |
| `loading` | `boolean` | 否 | 是否处于加载缓冲中状态 (开启后自动渲染居中旋转 loading 动画，并禁用点击与悬浮放大) |
| `loadingIcon` | `string` | 否 | 自定义 loading 图标 class (默认 'i-carbon-circle-dash animate-spin') |
| `active` | `boolean` | 否 | 是否处于激活高亮状态 (如正在播放、选区激活、高亮开启等) |
| `activeClass` | `string` | 否 | 激活状态下的附加样式 class (不传则使用默认品牌色浅底高亮) |
| `href` | `string` | 否 | 快捷链接 URL: 设置后自动具备 <a> 标签行为与链接跳转 |
| `target` | `string` | 否 | 链接 target (默认 _blank 如果传了 href 且为外部链接) |
| `rel` | `string` | 否 | 链接 rel 属性 |
| `confirmTitle` | `string \| JSX.Element` | 否 | 二次确认气泡标题 (设置后自动启用 Popconfirm 二次确认) |
| `confirmDescription` | `string \| JSX.Element` | 否 | 二次确认描述 |
| `confirmOkText` | `string` | 否 | 确认按钮文字 (默认: "确定") |
| `confirmCancelText` | `string` | 否 | 取消按钮文字 (默认: "取消") |
| `confirmOkVariant` | `'primary' \| 'danger' \| 'warning'` | 否 | 确认按钮样式变体 (默认: hoverStyle 为 'danger' 时为 'danger'，否则 'primary') |
| `confirmPlacement` | `Placement` | 否 | 气泡弹出方向 (默认: 'top') |
| `onConfirm` | `() => void \| Promise<void>` | 否 | 二次确认点击确定后的回调 (若不传且传入 onClick，确定时触发 onClick) |
| `onCancel` | `() => void` | 否 | 二次确认点击取消后的回调 |
| `tooltip` | `string \| JSX.Element` | 否 | 鼠标悬浮气泡提示 (设置后自动包裹 Tooltip 浮层) |
| `tooltipPlacement` | `'top' \| 'bottom' \| 'left' \| 'right'` | 否 | 气泡提示弹出方向 (默认: 'top') |
