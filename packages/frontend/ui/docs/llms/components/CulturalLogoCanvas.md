# CulturalLogoCanvas

- 分类：其他组件
- 源码：`src/components/CulturalLogoCanvas.tsx`

```ts
import { CulturalLogoCanvas } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `title` | `string` | 否 | 品牌主文字 |
| `hiddenText` | `string` | 否 | 暗藏文字或副标题 |
| `svgMarkup` | `string \| null` | 否 | 付费/授权态纯净 SVG 矢量源码 |
| `previewImageUrl` | `string \| null` | 否 | 未付费预览态低清带底纹栅格图 URL（防 F12 抓源码与 PS 修图） |
| `showToolbar` | `boolean` | 否 | 是否显示图底反转切换与透视网格控件 |
| `watermarkText` | `string` | 否 | 水印文案（为空时不叠加前端水印） |
| `polarMode` | `CulturalLogoPolarMode` | 否 | 极性模式：白底墨字 / 黑底白字(阴阳反转) / 朱砂高亮 |
| `onPolarModeChange` | `(mode: CulturalLogoPolarMode) => void` | 否 |  |
| `class` | `string` | 否 |  |
