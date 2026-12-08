# InfiniteScroll

- 分类：其他组件
- 源码：`src/components/InfiniteScroll.tsx`

```ts
import { InfiniteScroll } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `loading` | `boolean` | 是 | 是否正在加载新数据 |
| `hasMore` | `boolean` | 是 | 是否还有更多数据 |
| `onLoadMore` | `() => void` | 是 | 触发加载的回调函数 |
| `offset` | `number` | 否 | 距离底部多少像素时触发加载，默认 300 |
| `loadingText` | `string` | 否 | 自定义加载中的提示文案 |
| `noMoreText` | `string` | 否 | 自定义没有更多数据的提示文案 |
| `idleText` | `string` | 否 | 尚有更多但尚未进入加载态时的占位提示文案 |
| `throttleMs` | `number` | 否 | 触发防抖节流间隔（ms），默认 320，本地同步分页可设为 80 |
| `scrollRoot` | `() => HTMLElement \| null \| undefined` | 否 | 局部滚动容器（如 overflow-y-auto 的外层 div）。 传入后 IntersectionObserver 使用该 root，且不再监听 window 滚动； 不传则保持旧行为：监听 window + 视口检测（适合整页滚动）。 |
| `chainWhileVisible` | `boolean` | 否 | 为 true 时：一次加载结束后若哨兵仍在可视区内，会自动再调一次 onLoadMore（用于纯接口分页补满一屏）。 默认 false：避免短列表下与 IntersectionObserver 叠加连续触发（例如 UIA 场景两次无新增即误判「没有更多」）。 |
