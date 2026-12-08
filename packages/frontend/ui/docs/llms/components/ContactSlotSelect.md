# ContactSlotSelect

- 分类：其他组件
- 源码：`src/components/ContactSlotSelect.tsx`

```ts
import { ContactSlotSelect } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `valueName` | `string` | 否 | 已选主体名称（群名、好友备注或昵称） |
| `valueWxid` | `string` | 否 | 已选主体微信号 / 群 ID (xxx@chatroom) |
| `avatarUrl` | `string` | 否 | 头像 URL |
| `isGroup` | `boolean` | 否 | 是否为群聊 |
| `memberCount` | `number` | 否 | 群成员数量（若为群聊时可选） |
| `mode` | `'friend' \| 'group' \| 'all'` | 否 | 模式：'friend' \| 'group' \| 'all' (默认 'all') |
| `placeholder` | `string` | 否 | 空态主提示文案 |
| `description` | `string` | 否 | 空态副提示文案 |
| `pickText` | `string` | 否 | 挑选按钮文案（默认“挑选”） |
| `tagText` | `string` | 否 | 徽标文字（若不传：群聊默认显示“群聊”，个人可选） |
| `disabled` | `boolean` | 否 | 是否禁用 |
| `class` | `string` | 否 | 容器额外样式类 |
| `onPick` | `() => void` | 否 | 点击卡槽或“更换”时触发挑选 |
| `onClear` | `() => void` | 否 | 点击清除按钮时触发清空 |
