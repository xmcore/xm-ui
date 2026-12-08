# KeyboardPetBar

- 分类：其他组件
- 源码：`src/components/KeyboardPetBar.tsx`

```ts
import { KeyboardPetBar } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `petId` | `string` | 是 |  |
| `strokeCount` | `number` | 是 |  |
| `lastKey` | `string` | 是 |  |
| `targetPoint` | `KeyboardPetTargetPoint` | 否 |  |
| `allowSwitchPet` | `boolean` | 是 |  |
| `onPetChange` | `(petId: string) => void` | 是 |  |
| `variant` | `'default' \| 'glass' \| 'dark'` | 否 |  |
| `headerLeading` | `JSX.Element` | 否 |  |
| `extraActions` | `JSX.Element` | 否 |  |
| `muteTouchSound` | `boolean` | 否 |  |
