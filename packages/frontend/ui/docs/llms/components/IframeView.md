# IframeView

- 分类：其他组件
- 源码：`src/components/IframeView.tsx`

```ts
import { IframeView } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `url` | `string` | 是 | 嵌入的 URL |
| `title` | `string` | 否 | 标题，用于加载提示及 iframe title 属性 |
| `class` | `string` | 否 | 覆盖外层容器样式的 class |
| `style` | `string \| Record<string, string>` | 否 | 覆盖外层容器的 style |
| `allow` | `string` | 否 | 自定义允许的 iframe 特性，默认已包含常用配置 |
