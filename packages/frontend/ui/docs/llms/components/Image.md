# Image

- 分类：媒体特效
- 源码：`src/components/Image.tsx`

```ts
import { Image } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `src` | `string` | 否 | 图片资源链接 |
| `alt` | `string` | 否 | 替代文本 (也会在占位/预览时作为默认文本) |
| `fit` | `'cover' \| 'contain' \| 'fill' \| 'none' \| 'scale-down'` | 否 | 图片填充模式，默认 'cover' |
| `aspectRatio` | `string \| number` | 否 | 宽高比，如 '3/4', '16/9', '1/1', '4/3' 或纯数值 |
| `radius` | `'none' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl' \| 'full'` | 否 | 圆角规格，默认继承 |
| `lazy` | `boolean` | 否 | 是否开启原生懒加载，默认 true |
| `offlineCache` | `boolean` | 否 | 是否开启本地 CacheStorage 离线持久化加速与失效自愈，默认 true |
| `loadTimeoutMs` | `number` | 否 | 加载中超时转失败（毫秒），默认 4500；本地附图表可与视频并发时适当加大 |
| `referrerPolicy` | `ReferrerPolicy` | 否 | 防盗链策略，默认 'no-referrer' (防各大平台 CDN 403 阻断) |
| `crossOrigin` | `'anonymous' \| 'use-credentials' \| ''` | 否 | 跨域配置 |
| `draggable` | `boolean` | 否 | 是否允许拖拽，默认 false |
| `fallbackIcon` | `string` | 否 | 失败占位图标，默认 'i-carbon-image' |
| `fallbackText` | `string` | 否 | 失败占位辅助文本 (默认不喧宾夺主) |
| `fallback` | `JSX.Element \| string` | 否 | 自定义失败占位组件或备用图片 URL |
| `loadingPlaceholder` | `JSX.Element` | 否 | 自定义加载中骨架占位组件 |
| `preview` | `boolean` | 否 | 是否开启点击调用生态全屏预览器 filePreview，默认 false |
| `previewSrc` | `string` | 否 | 自定义预览图地址 (默认同 src) |
| `previewTitle` | `string` | 否 | 自定义预览文件名称/标题 |
| `blurPreviousOnChange` | `boolean` | 否 | 切换图片 src 时，在新图加载完成前使用上一张已加载图片作为高斯模糊背景 |
| `class` | `string` | 否 | 外层容器自定义 class |
| `imageClass` | `string` | 否 | 内层 <img> 标签自定义 class |
| `style` | `JSX.CSSProperties \| string` | 否 | 外层容器自定义 style |
| `onLoad` | `(e: Event) => void` | 否 | 加载成功回调 |
| `onError` | `(e: Event) => void` | 否 | 加载失败回调 |
| `onClick` | `(e: MouseEvent) => void` | 否 | 点击回调 |
