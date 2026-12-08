# TranslateSplitPanel

- 分类：其他组件
- 源码：`src/components/Translate/TranslateSplitPanel.tsx`

```ts
import { TranslateSplitPanel } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `sourceText` | `string` | 是 |  |
| `translatedText` | `string` | 是 |  |
| `sourceLang` | `string` | 是 |  |
| `targetLang` | `string` | 是 |  |
| `loading` | `boolean` | 否 |  |
| `engineLabel` | `string` | 否 |  |
| `latencyMs` | `number \| null` | 否 |  |
| `sceneLabel` | `string` | 否 |  |
| `glossaryHits` | `number` | 否 |  |
| `languages` | `LanguageOption[]` | 否 |  |
| `onSourceTextChange` | `(text: string) => void` | 是 |  |
| `onSourceLangChange` | `(lang: string) => void` | 是 |  |
| `onTargetLangChange` | `(lang: string) => void` | 是 |  |
| `onSwapLanguages` | `() => void` | 否 |  |
| `onTranslate` | `() => void` | 是 |  |
| `onSaveVocabulary` | `(source: string, target: string) => void` | 否 |  |
