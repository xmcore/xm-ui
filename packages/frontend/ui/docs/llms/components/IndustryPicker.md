# IndustryPicker

- 分类：表单输入
- 源码：`src/components/IndustryPicker/types.ts`

```ts
import { IndustryPicker } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `value` | `string \| string[]` | 否 | 当前选中的行业名称（单选为字符串，多选为字符串数组） |
| `onChange` | `(name: string \| string[], id?: string \| string[], profile?: IndustryProfile \| IndustryProfile[]) => void` | 否 | 选中回调，传出行业名称、行业 ID 和完整行业对象 |
| `placeholder` | `string` | 否 | 可选：占位符 |
| `mode` | `'single' \| 'multiple'` | 否 | 渲染模式：'single' 单选 \| 'multiple' 多选 |
| `inline` | `boolean` | 否 | 是否内联渲染（直接平铺，去掉触发按钮） |
| `maxSelection` | `number` | 否 | 多选上限 |
| `customRender` | `(ind: IndustryProfile, isActive: boolean, onSelect: () => void) => JSX.Element` | 否 | 自定义项渲染 |
| `theme` | `'brand' \| 'amber'` | 否 | 主题：'brand' (绿) \| 'amber' (金) |
| `onSettingsClick` | `(profile: IndustryProfile) => void` | 否 | 选项尾部配置按钮点击 |
| `industries` | `IndustryProfile[]` | 否 | 可选：静态或外部预拉取的行业列表数据源 |
| `onFetch` | `() => Promise<{ profiles: IndustryProfile[]; active_id?: string }>` | 否 | 数据拉取函数 (必须返回 profiles 数组) |
| `autoFetch` | `boolean` | 否 | 数据自动拉取（默认 true） |
| `confirmOnSwitch` | `boolean` | 否 | 切换行业时是否弹出确认框（默认 false，仅 某内部产品 header 使用） |
| `size` | `'sm' \| 'md' \| 'lg'` | 否 | 按钮尺寸：'sm' \| 'md' \| 'lg'，默认 'md' (ProTable 风格) |
| `quota` | `{ max: number; planName: string; activatedIds: string[]; usedCount?: number; onUpgrade?: () => void; onManage?: () => void; }` | 否 | 订阅配额信息（用于 Feature Gate 展示锁定/解锁） |
| `variant` | `'light' \| 'dark' \| 'glass'` | 否 | 视觉风格：'light' 亮色 \| 'dark' 暗色 \| 'glass' 玻璃态 (默认根据环境推断) |
| `clearable` | `boolean` | 否 | 是否显示清除按钮 |
| `prompt` | `string` | 否 | 内置提示标签（如"行业:"），显示在值之前，用于紧凑布局 |
| `compact` | `boolean` | 否 | 是否极简紧凑布局（隐藏文本，只留图标与下箭头，适合 Header 对齐） |
| `open` | `boolean` | 否 | 下拉框展开状态（受控模式可选） |
| `onOpenChange` | `(open: boolean) => void` | 否 | 下拉框展开状态变更回调 |
| `align` | `'left' \| 'right' \| 'center'` | 否 | 下拉面板对齐方向，默认 left（compact 默认 right） |
| `tooltip` | `string \| JSX.Element` | 否 | 触发按钮悬停提示文字（仅包裹在按钮外层，不影响弹出面板） |
| `fallbackOption` | `{ label: string; onSelect: () => void; isActive?: boolean; icon?: string; }` | 否 | 可选回退/默认快捷选项（常用于"跟随系统默认设置"等场景） |
