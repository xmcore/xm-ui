# XmHubDirectDropdown

- 分类：其他组件
- 源码：`src/components/xmHubTypes.ts`

```ts
import { XmHubDirectDropdown } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `items` | `XmHubItem[]` | 是 | 应用列表 |
| `hubTitle` | `string` | 否 | 中心标题或当前模块名称，如“控制中心”、“运营中心”等 |
| `currentAppId` | `string` | 否 | 当前激活的应用 ID（可选，若传入则会展示“当前”高亮及角标） |
| `onSelectApp` | `(item: XmHubItem) => void` | 否 | 点击应用回调 |
| `triggerText` | `string` | 否 | 触发按钮文案，默认为“直达同类应用” |
| `triggerClass` | `string` | 否 | 触发按钮附加样式 class |
| `align` | `'left' \| 'right'` | 否 | 下拉弹窗水平对齐方式，默认 'right' |
| `class` | `string` | 否 | 附加 class |
