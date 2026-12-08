# VolumeWidget

- 分类：媒体特效
- 源码：`src/components/volumeWidgetTypes.ts`

```ts
import { VolumeWidget } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `volume` | `number` | 否 |  |
| `isMuted` | `boolean` | 否 |  |
| `onVolumeChange` | `(volume: number) => void` | 否 |  |
| `onToggleMute` | `() => void` | 否 |  |
| `storageKey` | `string` | 否 |  |
| `mutedStorageKey` | `string` | 否 |  |
| `defaultVolume` | `number` | 否 |  |
| `defaultMuted` | `boolean` | 否 |  |
| `syncAcrossTabs` | `boolean` | 否 |  |
| `orientation` | `'vertical' \| 'horizontal'` | 否 |  |
| `mode` | `'popover' \| 'inline'` | 否 |  |
| `step` | `number` | 否 |  |
| `placement` | `'top' \| 'bottom' \| 'left' \| 'right'` | 否 |  |
| `showPercent` | `boolean` | 否 |  |
| `brandColor` | `string` | 否 |  |
| `popupVariant` | `'light' \| 'glass'` | 否 | 悬浮面板：light 生态浅色（默认）\| glass 深色磨砂（仅 dark/transparent 播控条） |
| `class` | `string` | 否 |  |
| `iconColor` | `string` | 否 | 喇叭颜色。桌面壁纸上与同一条播控的其它图标对齐 |
