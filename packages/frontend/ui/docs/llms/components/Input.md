# Input

- 分类：表单输入
- 源码：`src/components/Input.helpers.ts`

```ts
import { Input } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `onInput` | `((val: string, e?: Event & { currentTarget: HTMLInputElement }) => void) \| JSX.EventHandlerUnion<HTMLInputElement, InputEvent \| Event> \| any` | 否 | 输入变更实时通知：支持 (val: string) 业务签名与 (e: Event) 原生签名双模兼容 |
| `onChange` | `((val: string, e?: Event & { currentTarget: HTMLInputElement }) => void) \| JSX.EventHandlerUnion<HTMLInputElement, Event> \| any` | 否 | 焦点离开/提交变更通知：支持 (val: string) 业务签名与 (e: Event) 原生签名双模兼容 |
| `label` | `string` | 否 |  |
| `error` | `string` | 否 |  |
| `prefixIcon` | `string` | 否 |  |
| `suffixIcon` | `string` | 否 |  |
| `suffix` | `JSX.Element` | 否 | 末尾插槽，与 `suffixIcon` 二选一有优先级：有 `suffix` 时不显示 `suffixIcon` |
| `clearable` | `boolean` | 否 | 是否开启激活后清除功能。未传时：普通文本类（含 email/tel 等）默认 `true`； 带 `suffix` 时默认不显示，可显式 `clearable={true}` 开启；可 `clearable={false}` 关闭。 有输入内容且激活输入框时，展示在悬浮功能列表中。 |
| `onClear` | `() => void` | 否 |  |
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg'` | 否 | 尺寸：'xs' (26px) \| 'sm' (32px) \| 'md' (40px) \| 'lg' (48px)，默认 'sm' |
| `loading` | `boolean` | 否 | 是否处于加载状态（常用于异步搜索） |
| `loadingIcon` | `string` | 否 | 加载状态显示的图标，默认为 i-carbon-circle-dash |
| `prompt` | `string` | 否 | 内置提示标签（如“状态:”），显示在输入内容之前，用于紧凑布局 |
| `showErrorText` | `boolean` | 否 | 是否显示错误文本提示 |
| `suffixText` | `string` | 否 | 后缀文字，例如二级域名中的域名后缀（如：.xmcore.top） |
| `pathPicker` | `boolean` | 否 | 是否开启本地物理路径选择按钮（桌面壳特权，会根据 pickerType 在右侧渲染文件夹/文件选择后缀并回填输入框） |
| `pickerType` | `'file' \| 'directory'` | 否 | 选择的类型：'file'（文件）还是 'directory'（文件夹），默认 'directory' |
| `customPathPicker` | `() => Promise<string \| null>` | 否 | 自定义路径选择实现逻辑（可选，若提供则优先由调用方托管原生选择弹窗） |
| `onPathPick` | `(path: string) => void` | 否 | 选择路径后的回调通知 |
| `copyable` | `boolean` | 否 | 是否开启激活后一键复制功能。 开启后，激活输入框时在悬浮功能列表中展示复制操作，点击自动复制输入框内容，并提供轻提示反馈。 |
| `copyText` | `string` | 否 | 自定义复制文本（未传时默认读取输入框当前的 value 或真实内容） |
| `copyTooltip` | `string \| false` | 否 | 复制成功后的提示文案，默认“已复制到剪贴板”；设为 false 时不弹 toast |
| `onCopy` | `(text: string) => void` | 否 | 复制成功后的自定义回调函数 |
| `pasteable` | `boolean` | 否 | 是否开启激活后粘贴功能。未传时，普通文本类输入默认开启；`pasteable={false}` 关闭。 激活输入框后在悬浮功能列表中展示，点击读取系统剪贴板并写入当前光标处。 |
| `actionPopover` | `boolean` | 否 | 是否在激活输入框后展示带有小三角的悬浮功能弹窗（收纳粘贴、清空、复制、选路径、展开编辑等）。 默认开启（`bare` 模式除外）；设为 `false` 可完全禁用悬浮功能弹窗。 |
| `valueTransform` | `(raw: string) => string` | 否 | 键入与粘贴写入前的规整（如手机号去区号）。返回值会回写到输入框。 |
| `bare` | `boolean` | 否 | 去掉自身边框、底色与固定高度，嵌入外部胶囊（登录框等）时使用 |
| `inputClass` | `string` | 否 | 附加到内部 input 的 class（外层 class 仍作用于包裹层） |
| `prioritizeContent` | `boolean` | 否 | 窄列/栅格挤压时优先保证输入内容可见：按 value 与 placeholder 推算最小 ch， 并在内部 input 启用横向滚动读全（不影响未设该属性的既有布局）。 |
| `contentMinCh` | `number` | 否 | 内容区最小字符宽（ch）；可单独使用，或与 prioritizeContent 叠加取更大值 |
| `glass` | `boolean` | 否 | 是否开启毛玻璃/磨砂透光玻璃样式 (Glassmorphism)，默认 false |
| `ipInput` | `boolean` | 否 | 是否开启商业级局域网 IP 地址分段输入模式（四段式免输点，支持常用网段一键选择） |
| `ipPresets` | `string[]` | 否 | IP输入模式下自定义常用网段列表，例如 ['192.168.1', '192.168.0'] |
| `expandable` | `boolean` | 否 | 是否开启大弹窗长文本编辑模式。 开启后在输入框后置渲染展开编辑图标，点击后弹出多行文本编辑模态层， 方便用户对超长文本、多行内容、活动文案等进行沉浸式编辑与字数实时统计。 |
| `expandTitle` | `string` | 否 | 展开编辑模态弹窗的标题（未传时默认优先取 label，兜底取“编辑文本内容”） |
| `expandPlaceholder` | `string` | 否 | 展开编辑模态弹窗内部大输入框的 placeholder 提示 |
| `expandMaxLength` | `number` | 否 | 展开编辑模态弹窗的最大字数限制 |
| `expandTip` | `string` | 否 | 展开编辑模态弹窗底部的辅助提示文案 |
| `expandRows` | `number` | 否 | 展开编辑模态弹窗的默认行数，默认 8 行 |
