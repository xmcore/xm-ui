# UniversalFileDropOverlay

- 分类：其他组件
- 源码：`src/components/UniversalFileDropOverlay.tsx`

```ts
import { UniversalFileDropOverlay } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `isDragging` | `boolean \| (() => boolean)` | 是 | 拖拽状态（支持 boolean 或 Accessor） |
| `text` | `string` | 否 | 主引导文案 |
| `subText` | `string` | 否 | 副标题或支持格式说明文案 |
| `icon` | `string` | 否 | 图标 Class (如 i-carbon-upload, i-carbon-cloud-download) |
| `theme` | `FileDropTheme` | 否 | 配色主题，默认 'blue' |
| `class` | `string` | 否 | 外层容器自定义样式 Class |
| `badgeClass` | `string` | 否 | 药丸徽章自定义样式 Class |
| `children` | `JSX.Element` | 否 | 子元素（若希望作为包裹容器时使用） |
