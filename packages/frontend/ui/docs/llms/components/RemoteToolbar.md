# RemoteToolbar

- 分类：视效舞台
- 源码：`src/components/RemoteControl/types.ts`

```ts
import { RemoteToolbar } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `quality` | `RemoteQualityLevel` | 是 | 当前画质 |
| `onQualityChange` | `(quality: RemoteQualityLevel) => void` | 是 |  |
| `displayMode` | `RemoteDisplayMode` | 是 | 当前画面适应模式 |
| `onDisplayModeChange` | `(mode: RemoteDisplayMode) => void` | 是 |  |
| `displays` | `{ id: number; name: string; primary?: boolean }[]` | 否 | 被控端显示器列表（由 display_catalog 回执填充） |
| `peers` | `{ id: string; label: string; hint?: string }[]` | 否 | 最近连接，供会话中切换被控 |
| `activePeerId` | `string` | 否 |  |
| `onSelectPeer` | `(id: string) => void` | 否 |  |
| `displayId` | `number` | 否 | 当前显示器 ID |
| `displayCount` | `number` | 否 |  |
| `onDisplayChange` | `(id: number) => void` | 否 |  |
| `onSendShortcut` | `(action: string) => void` | 是 | 快捷键下发 |
| `clipboardSync` | `boolean` | 是 | 剪贴板双向同步 |
| `onToggleClipboardSync` | `(enabled: boolean) => void` | 是 |  |
| `onPushClipboard` | `() => void` | 否 | 会话内推送本地剪贴板到被控端（W4） |
| `onSendFile` | `() => void` | 否 | 会话内发送文件到被控端（W4） |
| `onSendGratitude` | `(gift: 'heart' \| 'muyu' \| 'coffee') => void` | 否 | 会话内感恩互动（heart / muyu / coffee） |
| `isFullscreen` | `boolean` | 是 | 全屏切换 |
| `onToggleFullscreen` | `() => void` | 是 |  |
| `onDisconnect` | `() => void` | 是 | 断开连接回调 |
| `touchMode` | `RemoteTouchMode` | 否 | 触屏操控模式（传入 onTouchModeChange 后移动端控制坞显示切换键） |
| `onTouchModeChange` | `(mode: RemoteTouchMode) => void` | 否 |  |
| `onInputEvent` | `(event: RemoteInputEvent) => void` | 否 | 移动端控制坞的软键盘 / 组合键输出（不传则隐藏键盘入口） |
| `onMinimize` | `() => void` | 否 | 收起工作台回到宿主页面（会话保持）；不传则不显示 |
| `sessionSettingsOpen` | `boolean` | 否 | 工具栏「画面/声音/隐身」下拉面板是否展开 |
| `onToggleSessionSettings` | `() => void` | 否 |  |
| `sessionSettingsPanel` | `JSX.Element` | 否 | 由产品注入的面板内容（通常为 RemoteArtifactBar embedded） |
| `class` | `string` | 否 | 额外的操作插槽 |
