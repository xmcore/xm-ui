# Terminal

- 分类：其他组件
- 源码：`src/components/Terminal.tsx`

```ts
import { Terminal } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `title` | `string` | 否 |  |
| `initialLines` | `TerminalLine[] \| (() => TerminalLine[])` | 否 | 支持传入 getter 函数（推荐，响应式）或静态数组 |
| `welcomeMessage` | `string` | 否 |  |
| `onCommandSubmit` | `(cmd: string) => string \| TerminalLine[]` | 否 |  |
| `class` | `string` | 否 |  |
| `prompt` | `string` | 否 | 自定义命令行提示符前缀，默认为 'XM-Bot' |
| `showInput` | `boolean` | 否 | 控制是否显示底部命令输入框，默认为 false |
| `glass` | `boolean` | 否 | 开启毛玻璃/磨砂透光玻璃效果 (Glassmorphism)，默认 false |
