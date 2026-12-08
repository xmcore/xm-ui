# ProCardGrid

- 分类：数据展示
- 源码：`src/components/ProCardGrid.tsx`

```ts
import { ProCardGrid } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `dataSource` | `readonly T[] \| (() => readonly T[]) \| undefined` | 否 | 数据源 (支持静态数组或响应式 Accessor) |
| `data` | `readonly T[] \| (() => readonly T[]) \| undefined` | 否 | 数据源别名兼容 (部分业务直接传入 data) |
| `layout` | `ProCardGridLayout` | 否 | 布局模式：'grid'（响应式自适应网格）或 'list'（垂直流式卡片），默认 'grid' |
| `cols` | `number \| string` | 否 | 网格列数（仅在 layout="grid" 时生效）： - 传数字 1 ~ 6：自动映射对应的响应式断点类名 - 传自定义类名：如 "grid-cols-1 md:grid-cols-2 lg:grid-cols-4" 默认：3 列响应式（"grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"） |
| `gap` | `string` | 否 | 栅格/纵向间距 class，默认 'gap-4'（网格）或 'space-y-3'（列表） |
| `keyed` | `boolean \| ((item: T) => any)` | 否 | 键控模式：默认 false（按索引复用）；支持 true（按引用）或自定义键提取函数 (item: T) => any |
| `gridClass` | `string` | 否 | 自定义网格类名 (覆盖或替代 cols/gap 拼接) |
| `loading` | `boolean \| (() => boolean)` | 否 | 是否处于加载中状态：为 true 时自动渲染居中加载态 |
| `loadingText` | `string` | 否 | 加载文案，默认 '数据加载中…' |
| `loadingFallback` | `JSX.Element` | 否 | 自定义加载组件（若不传则使用内置标准 InlineLoading） |
| `emptyProps` | `EmptyProps` | 否 | 空状态属性：透传给生态标准 Empty 组件 |
| `empty` | `JSX.Element` | 否 | 自定义空状态插槽（若不传则根据 emptyProps 渲染标准 Empty） |
| `emptyAction` | `JSX.Element` | 否 | 快捷空状态操作按钮插槽（合并至 emptyProps.children） |
| `renderItem` | `(item: T, index: any) => JSX.Element` | 否 | 单个卡片/条目的渲染函数 (index 同时支持 index() 响应式调用与数字直接读取) |
| `children` | `((item: T, index: any) => JSX.Element) \| JSX.Element` | 否 | children 插槽（支持直接作为 renderItem 渲染函数传入） |
| `class` | `string` | 否 | 外层容器自定义 class |
| `containerClass` | `string` | 否 | 内部网格/列表容器自定义 class |
| `header` | `JSX.Element` | 否 | 头部插槽（位于加载/空态/数据容器上方） |
| `footer` | `JSX.Element` | 否 | 底部插槽（例如底部分页栏，默认仅在有数据且未加载时渲染） |
