# PersonaGalaxy3D

- 分类：视效舞台
- 源码：`src/components/PersonaGalaxy3D/types.ts`

```ts
import { PersonaGalaxy3D } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `data` | `PersonaGalaxyData \| null` | 是 |  |
| `selectedKey` | `string \| null` | 否 |  |
| `onSelectDimension` | `(item: GalaxyDimensionItem) => void` | 否 |  |
| `width` | `number \| string` | 否 |  |
| `height` | `number \| string` | 否 |  |
| `class` | `string` | 否 |  |
| `dark` | `boolean` | 否 |  |
| `actions` | `any` | 否 | 右上角操作区插槽 (如聚合的即时透视、视角复位、全屏视界等图标工具栏) |
| `onResetRef` | `(resetFn: () => void) => void` | 否 | 暴露内部引擎视角复位等方法给外部调用 |
