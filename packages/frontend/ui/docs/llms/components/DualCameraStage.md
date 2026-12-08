# DualCameraStage

- 分类：其他组件
- 源码：`src/components/DualCameraStage/DualCameraStage.tsx`

```ts
import { DualCameraStage } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `rearStream` | `MediaStream \| null` | 否 | 后置高清摄像头流（默认主画幅） |
| `frontStream` | `MediaStream \| null` | 否 | 前置摄像头流（默认副画幅同屏监看） |
| `layout` | `DualCameraLayoutConfig` | 是 |  |
| `onLayoutChange` | `(next: DualCameraLayoutConfig) => void` | 否 |  |
| `interactive` | `boolean` | 否 | 是否允许指针拖拽与右下角缩放副画幅 |
| `onRegisterCapture` | `(fn: () => Promise<DualCameraCaptureResult \| null>) => void` | 否 | 注册抓取合成画面的方法给父级调用 |
| `class` | `string` | 否 |  |
