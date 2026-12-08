# SettingTile

- 分类：其他组件
- 源码：`src/components/SettingCard/SettingTile.tsx`

```ts
import { SettingTile } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `title` | `string \| JSX.Element` | 是 | 设置项主标题 |
| `description` | `string \| JSX.Element` | 否 | 设置项辅助描述 |
| `icon` | `string` | 否 | 左侧可选图标（如 UnoCSS 类名 i-carbon-chat） |
| `badge` | `string \| JSX.Element` | 否 | 徽标标签（如 "零误判"、"推荐"） |
| `instruction` | `InstructionGuideProps` | 否 | 指令指南配置（传入后自动在标题右侧渲染生态统一的白色小三角指令提示） |
| `helpContent` | `JSX.Element \| string` | 否 | 快捷帮助提示（支持 JSX 或字符串，自动在标题右侧渲染生态统一的 Popover 小三角提示） |
| `helpTitle` | `string \| JSX.Element` | 否 |  |
| `checked` | `boolean` | 否 | 开关快捷受控属性：传入 boolean 时自动渲染标准 Switch，无需手写子元素 |
| `onChange` | `(checked: boolean) => void` | 否 |  |
| `confirmTitle` | `string \| JSX.Element` | 否 | 开关开启二次确认气泡标题 |
| `confirmDescription` | `string \| JSX.Element` | 否 |  |
| `confirmCloseTitle` | `string \| JSX.Element` | 否 | 开关关闭二次确认气泡标题 |
| `confirmCloseDescription` | `string \| JSX.Element` | 否 |  |
| `layout` | `'row' \| 'stack'` | 否 | 排版形态：'row' (默认左右横排，适合开关/操作) \| 'stack' (上下排版，适合数值输入框) |
| `disabled` | `boolean` | 否 | 是否禁用 |
| `onClick` | `() => void` | 否 | 点击卡片的回调（可选，若提供且无 Switch 时卡片显示 hover 指针） |
| `children` | `JSX.Element` | 否 | 自定义子组件（右侧控件或下方输入槽） |
| `class` | `string` | 否 | 自定义外层 Class |
