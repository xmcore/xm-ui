# OpenSourceBanner

- 分类：其他组件
- 源码：`src/components/OpenSourceBanner.tsx`

```ts
import { OpenSourceBanner } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `license` | `string` | 否 | 开源协议名称，默认 'MIT License' |
| `tags` | `OpenSourceBannerTag[]` | 否 | 顶部标签列表；传入时覆盖默认标签组 |
| `description` | `string` | 否 | 开源免费声明正文 |
| `benefits` | `OpenSourceBannerBenefit[]` | 否 | 右侧/下方紧凑权益说明列表 |
| `icon` | `string` | 否 | 左侧徽章图标类名（UnoCSS 图标） |
| `extra` | `JSX.Element` | 否 | 额外操作插槽（如 GitHub / npm 链接按钮） |
| `class` | `string` | 否 |  |
