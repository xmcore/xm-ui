# InstructionGuide

- 分类：其他组件
- 源码：`src/components/InstructionPopover.tsx`

```ts
import { InstructionGuide } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `title` | `string \| JSX.Element` | 否 | 指南主标题，如 "快捷加分指令与口头禅" |
| `icon` | `string` | 否 | 标题前置 UnoCSS 图标类名，如 "i-carbon-add-alt text-brand" |
| `items` | `InstructionRuleItem[]` | 否 | 指令规则列表 |
| `steps` | `Array<string \| InstructionStepItem>` | 否 | 带序号的操作步骤列表（支持纯文本或 { title, desc } 对象） |
| `activeStep` | `number` | 否 | 当前高亮的步骤索引（从 0 开始，默认 0） |
| `onStepClick` | `(index: number) => void` | 否 | 点击步骤条目回调 |
| `tip` | `string \| JSX.Element` | 否 | 底部提示说明（如 "私聊发直接认领好友；群聊发需 @提及 或包含人名。金额支持带“点/分/元/块/米”。"） |
| `tipIcon` | `string` | 否 | 底部提示图标类名，默认为 "i-carbon-idea text-amber-500"（严禁使用 unicode emoji！） |
| `children` | `JSX.Element` | 否 | 自定义主体内容插槽（若提供则替换或补充规则列表） |
| `class` | `string` | 否 | 自定义类名 |
