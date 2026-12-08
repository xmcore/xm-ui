# KeyboardPetProviderRender

- 分类：其他组件
- 源码：`src/components/KeyboardPetRegistry.ts`

```ts
import { KeyboardPetProviderRender } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `petId` | `string` | 是 |  |
| `strokeCount` | `number` | 是 |  |
| `lastKey` | `string` | 是 |  |
| `targetPoint` | `KeyboardPetTargetPoint` | 否 |  |
| `allowSwitchPet` | `boolean` | 是 |  |
| `onPetChange` | `(petId: string) => void` | 是 |  |
| `compact` | `boolean` | 否 |  |
| `headerLeading` | `JSXElement` | 否 |  |
| `extraActions` | `JSXElement` | 否 |  |
| `muteTouchSound` | `boolean` | 否 |  |
