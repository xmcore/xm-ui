# LicensePlatePicker

- 分类：表单输入
- 源码：`src/components/LicensePlatePicker/types.ts`

```ts
import { LicensePlatePicker } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `value` | `string` | 否 | 当前车牌值，如 "粤B·88888" |
| `onChange` | `(value: string) => void` | 否 | 变更回调 |
| `size` | `'sm' \| 'md' \| 'lg'` | 否 | 尺寸：'sm' \| 'md' \| 'lg'，默认 'md' |
| `variant` | `'light' \| 'dark' \| 'glass'` | 否 | 视觉风格：'light' \| 'dark' \| 'glass' |
| `disabled` | `boolean` | 否 | 是否禁用 |
| `placeholder` | `string` | 否 | 占位提示 |
| `hideMap` | `boolean` | 否 | 是否隐藏地图，只保留键盘输入 |
| `required` | `boolean` | 否 | 是否为必填项 |
| `region` | `'CN' \| 'HK' \| 'MO'` | 否 | 初始默认车牌属地：'CN' (中国大陆) \| 'HK' (中国香港) \| 'MO' (中国澳门)，默认 'CN' |
| `defaultCitySelectMode` | `'map' \| 'list'` | 否 | 市级选择默认展示模式：'map' (地图点选) \| 'list' (列表点选)，默认 'map' |
