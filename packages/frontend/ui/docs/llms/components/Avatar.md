# Avatar

- 分类：通用基础
- 源码：`src/components/Avatar.tsx`

```ts
import { Avatar } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `src` | `string` | 否 | 头像图片 URL 或动容视界生命体协议 |
| `name` | `string` | 否 | 用户名（用于生成生命体种子、首字母和渐变色） |
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg' \| number` | 否 | 尺寸：预设或像素数值 |
| `shape` | `'circle' \| 'square'` | 否 | 形状 |
| `showStatus` | `boolean` | 否 | 是否显示在线状态点 |
| `online` | `boolean` | 否 | 在线状态 |
| `isPro` | `boolean` | 否 | 是否 Pro 会员（显示金色渐变边框） |
| `cacheBust` | `boolean` | 否 | 是否启用缓存击穿（src 变化时自动追加版本参数） |
| `bgMode` | `'hash' \| 'brand'` | 否 | 背景渲染模式：哈希多色(默认) \| 当前产品主题色(brand) |
