# PageContainer

- 分类：导航布局
- 源码：`src/components/PageContainer.tsx`

```ts
import { PageContainer } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `title` | `string` | 否 | 页面标题（用于语义标识，避免透传为原生 DOM title 导致鼠标全屏悬浮弹出原生浮条） |
| `fullHeight` | `boolean` | 否 | 是否占满整屏高度并限制内容滚动 (适用于通讯录等内置滚动的复杂工具页) |
| `flush` | `boolean` | 否 | 是否无缝铺满（移除所有外边距与灰色底色，内容整体白底满边） |
| `withCard` | `boolean` | 否 | 内容区是否自带白色圆角卡片包裹 |
| `maxWidth` | `'narrow' \| 'default' \| 'full'` | 否 |  |
| `pad` | `'default' \| 'none' \| 'compact'` | 否 | 内容区内边距：默认手机左右 px-2，避免和卡片内边距叠成大白边；none 去内边距；compact 更紧 |
