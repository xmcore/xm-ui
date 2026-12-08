# StepSkyCanvas

- 分类：其他组件
- 源码：`src/components/fx/StepSkyCanvas.tsx`

```ts
import { StepSkyCanvas } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `photos` | `string[]` | 否 | 传入照片/天空图片列表 (支持 URL、本地路径、base64) |
| `showShoes` | `boolean` | 否 | 是否显示底部踩踏鞋尖俯视剪影，默认为 true |
| `interactive` | `boolean` | 否 | 是否启用交互 (鼠标悬停踏步/点击水波)，默认为 true |
| `paused` | `boolean` | 否 | 是否暂停渲染 (用于节能休眠或离屏优化) |
| `class` | `string` | 否 | 自定义 CSS 类名 |
| `style` | `JSX.CSSProperties` | 否 | 自定义行内样式 |
| `onReady` | `(engine: StepSkyEngine) => void` | 否 | 引擎就绪生命周期回调，可取得底层 StepSkyEngine 实例 |
