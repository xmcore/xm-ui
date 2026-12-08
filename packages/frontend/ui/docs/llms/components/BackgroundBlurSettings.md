# BackgroundBlurSettings

- 分类：其他组件
- 源码：`src/components/BackgroundBlurSettings.tsx`

```ts
import { BackgroundBlurSettings } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `enableBackgroundBlur` | `boolean` | 是 |  |
| `onEnableBlurChange` | `(checked: boolean) => void` | 是 |  |
| `backgroundBlurRadius` | `number` | 是 |  |
| `onBlurRadiusChange` | `(radius: number) => void` | 是 |  |
| `isMobile` | `boolean` | 否 |  |
| `children` | `JSX.Element` | 是 |  |
| `colors` | `string[]` | 否 | 自适应封面提取出的色调渐变色组 |
