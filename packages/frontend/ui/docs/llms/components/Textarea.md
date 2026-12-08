# Textarea

- 分类：表单输入
- 源码：`src/components/Textarea.tsx`

```ts
import { Textarea } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `onInput` | `((val: string, e?: Event & { currentTarget: HTMLTextAreaElement }) => void) \| JSX.EventHandlerUnion<HTMLTextAreaElement, InputEvent \| Event> \| any` | 否 | 实时输入变更通知：支持 (val: string) 与 (e: Event) 双签名 |
| `onChange` | `((val: string, e?: Event & { currentTarget: HTMLTextAreaElement }) => void) \| JSX.EventHandlerUnion<HTMLTextAreaElement, Event> \| any` | 否 | 提交/失焦变更通知：支持 (val: string) 与 (e: Event) 双签名 |
| `label` | `string \| JSX.Element` | 否 |  |
| `error` | `string` | 否 |  |
| `showErrorText` | `boolean` | 否 |  |
| `glass` | `boolean` | 否 |  |
| `autosize` | `boolean` | 否 | 是否开启内容高度动态自适应 |
| `copyable` | `boolean` | 否 | 是否开启右上角一键复制按钮 |
| `copyText` | `string` | 否 | 自定义复制内容（默认取 textarea 的 value） |
| `copyTooltip` | `string \| false` | 否 | 复制完成轻提示文案，默认“已复制到剪贴板”，传 false 则不弹 toast |
| `onCopy` | `(text: string) => void` | 否 | 复制完成回调 |
| `suffixIcon` | `string` | 否 | 后置图标 class（如 'i-carbon-magic-wand'） |
| `suffix` | `JSX.Element` | 否 | 后置自定义插槽/元素 |
| `suffixTitle` | `string` | 否 | 后置图标按钮 hover 提示标题 |
| `onSuffixClick` | `(e: MouseEvent) => void` | 否 | 后置图标点击事件 |
| `suffixLoading` | `boolean` | 否 | 后置图标是否处于 loading 状态 |
| `suffixPlacement` | `'bottom-right' \| 'top-right'` | 否 | 后置挂载角：'bottom-right' (默认右下角) \| 'top-right' (右上角) |
| `loading` | `boolean` | 否 | 输入区全幅遮罩加载态（AI 润色 / 解析中等），禁用编辑并展示提示 |
| `loadingText` | `string` | 否 | 遮罩提示文案，默认「处理中…」 |
| `loadingIcon` | `string` | 否 | 遮罩图标 class，默认旋转圆环 |
| `bare` | `boolean` | 否 | 去掉边框、底色和外壳间距，嵌进气泡等已有容器里就地改字 |
