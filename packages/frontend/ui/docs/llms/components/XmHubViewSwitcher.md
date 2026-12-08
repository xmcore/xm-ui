# XmHubViewSwitcher

- 分类：其他组件
- 源码：`src/components/xmHubTypes.ts`

```ts
import { XmHubViewSwitcher } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `viewMode` | `XmHubViewMode` | 是 | 当前选中的视图模式 |
| `onChangeViewMode` | `(mode: XmHubViewMode) => void` | 是 | 切换视图模式回调 |
| `triggerClass` | `string` | 否 | 触发器按钮附加样式 |
| `class` | `string` | 否 | 容器附加 class |
| `align` | `'left' \| 'right'` | 否 | 下拉弹窗水平对齐方式，默认 'right' |
