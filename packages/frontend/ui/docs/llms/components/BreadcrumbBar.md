# BreadcrumbBar

- 分类：其他组件
- 源码：`src/components/FileBrowser/BreadcrumbBar.tsx`

```ts
import { BreadcrumbBar } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `breadcrumbs` | `BreadcrumbItem[]` | 是 |  |
| `drives` | `DriveInfo[]` | 否 |  |
| `currentPath` | `string` | 否 |  |
| `onDirOpen` | `(path: string) => void` | 是 |  |
| `leading` | `JSX.Element` | 否 | 地址栏「此电脑」前的插槽（如目录树展开/收起） |
| `class` | `string` | 否 |  |
