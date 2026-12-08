# ArchiveImportButton

- 分类：其他组件
- 源码：`src/components/archive/ArchiveImportButton.tsx`

```ts
import { ArchiveImportButton } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `label` | `string` | 否 | 按钮文案，默认 '导入离线包' |
| `icon` | `string` | 否 | 自定义图标类名，默认 'i-carbon-upload' |
| `accept` | `string` | 否 | 接收的文件扩展名，默认 '.zip' |
| `variant` | `'compact' \| 'default'` | 否 | 视觉变体：'compact' 适用于紧凑卡片/栏目头部，'default' 为标准按钮 |
| `loading` | `boolean` | 否 | 是否处于加载中（支持外部受控） |
| `disabled` | `boolean` | 否 | 是否禁用 |
| `title` | `string` | 否 | 悬浮提示文案 |
| `class` | `string` | 否 | 自定义 class |
| `onImportFile` | `(file: File) => Promise<void> \| void` | 是 | 文件选中并导入执行回调（支持异步 Promise 自动托管 loading） |
| `children` | `JSX.Element` | 否 | 额外的子元素或自定义内容 |
