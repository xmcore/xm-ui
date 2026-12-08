# MusicParticles

- 分类：视效舞台
- 源码：`src/components/MusicParticles/types.ts`

```ts
import { MusicParticles } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `isPlaying` | `boolean` | 是 |  |
| `type` | `ParticleEffectType` | 否 |  |
| `color` | `string` | 否 |  |
| `colors` | `string[]` | 否 |  |
| `beatIntensity` | `number` | 否 |  |
| `size` | `number` | 否 |  |
| `sizeOffset` | `number` | 否 |  |
| `windSpeed` | `number` | 否 |  |
| `weatherType` | `'clear' \| 'rain' \| 'snow'` | 否 |  |
| `currentLyricText` | `string` | 否 |  |
| `onActiveTypeChange` | `(activeType: ParticleEffectType) => void` | 否 |  |
| `enableMouseInteraction` | `boolean` | 否 |  |
| `active` | `boolean \| (() => boolean)` | 否 |  |
| `class` | `string` | 否 |  |
| `style` | `any` | 否 |  |
