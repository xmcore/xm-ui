# AppCloneCard

- 分类：其他组件
- 源码：`src/components/AppCloneCard.tsx`

```ts
import { AppCloneCard } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `app` | `SandboxedAppInfo` | 是 |  |
| `onLaunchInstance` | `(packageName: string, userId: number) => void` | 是 |  |
| `onStopInstance` | `(packageName: string, userId: number) => void` | 否 |  |
| `onCreateNewInstance` | `(packageName: string) => void` | 是 |  |
