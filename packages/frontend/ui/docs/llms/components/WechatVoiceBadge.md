# WechatVoiceBadge

- 分类：其他组件
- 源码：`src/components/WechatChatMessageList/WechatVoiceBadge.tsx`

```ts
import { WechatVoiceBadge } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `content` | `string` | 是 | 语音消息原始内容，支持 [语音: /api/...] 9" 或 [语音] 9" 或纯秒数 9" |
| `voiceId` | `string` | 否 | 可选的语音唯一 ID |
| `onResolveVoice` | `() => Promise<string \| null \| undefined>` | 否 | 动态解析真实语音 URL 的异步钩子（兜底无 URL 的控制中心消息） |
| `class` | `string` | 否 | 附加样式类 |
| `compact` | `boolean` | 否 | 是否紧凑模式 |
