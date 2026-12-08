# FilePreview 全局文件预览组件服务

XM 统一文件预览组件生态服务。支持图片、视频、音频、纯文本和常规文件的极简可视化预览，免去各个产品线重复造轮子的成本。

## 核心特性
1. **多媒体支持**：图片缩放、多维旋转；音视频即时播放；纯文本自动 fetch 并展示。
2. **画廊连续翻页**：支持传入 `items` 列表进行多图/多文件连续预览，左右悬浮切换按钮与键盘 `←` / `→` 方向键快捷翻页，带序号标签指示。
3. **全局化 API 调用**：无需在单页面手动引入 Dialog 弹窗，引入 `filePreview` 即可全局拉起。
4. **高自定义动作**：可动态配置底部功能按钮和 onClick 回调函数。
5. **统一设计规范**：浅色主题对齐控制台 Dialog（`--bg-elevated` 白底），继承 `@xmcore/ui` 设计令牌与圆角微动效。

---

## 快速使用

### 1. 挂载全局 Provider
在应用的根组件（例如 `App.tsx` 或布局容器）中挂载 `<FilePreviewProvider />`。

```tsx
import { FilePreviewProvider } from '@xmcore/ui'

export function App() {
  return (
    <div>
      {/* 你的路由与页面 */}
      <FilePreviewProvider />
    </div>
  )
}
```

### 2. 通过 API 触发预览

#### 模式 A：单文件预览
```tsx
import { filePreview } from '@xmcore/ui'

filePreview.open({
  filename: 'demo_video.mp4',
  url: 'http://127.0.0.1:18080/files/demo_video.mp4',
})
```

#### 模式 B：多图/多文件画廊连续预览（支持左右切换与键盘方向键）
```tsx
import { filePreview } from '@xmcore/ui'

filePreview.open({
  items: [
    { filename: '车间现场-1.jpg', url: 'https://.../1.jpg' },
    { filename: '车间现场-2.jpg', url: 'https://.../2.jpg' },
    { filename: '车间现场-3.jpg', url: 'https://.../3.jpg' },
  ],
  initialIndex: 0, // 初始展示第几张
  loop: false,     // 是否首尾循环（默认 false）
})
```

---

## API 参考

### `filePreview` 控制器
* `filePreview.open(options: FilePreviewOptions)`: 打开预览弹窗。
* `filePreview.close()`: 关闭预览弹窗。

### 位置预览（微信位置卡）

```ts
filePreview.open({
  fileType: 'location',
  filename: '星巴克（珠江新城店）',
  location: { name: '星巴克（珠江新城店）', addr: '广州市天河区...', lat: '23.12', lng: '113.32' },
  url: 'https://uri.amap.com/marker?position=113.32,23.12&name=...', // 可选外链
  fullScreen: true,
})
```

微信聊天气泡 `WechatLocationCard` 已默认接入此能力，业务仓禁止再造独立地图弹窗。

### `FilePreviewOptions` 属性列表
| 属性名 | 类型 | 是否必填 | 默认值 | 描述 |
| :--- | :--- | :--- | :--- | :--- |
| `items` | `(FilePreviewItem \| string)[]` | 否 | - | 多文件/多图片列表，传入即开启左右悬浮翻页与键盘翻页 |
| `initialIndex` | `number` | 否 | `0` | 初始激活项索引下标 |
| `loop` | `boolean` | 否 | `false` | 是否开启首尾循环切换 |
| `onIndexChange` | `(index: number, item: FilePreviewItem) => void` | 否 | - | 切换文件/图片时的回调通知 |
| `filename` | `string` | 否 | - | 预览的文件名称（单文件模式必填，自动根据后缀推导类型及图标） |
| `url` | `string` | 否 | - | 预览文件所在的直链或者本地局域网服务地址 |
| `fileType` | `'image' \| 'video' \| 'audio' \| 'text' \| 'pdf' \| 'other'` | 否 | 自动推导 | 可手动指定文件类型，覆盖默认后缀推导逻辑 |
| `actions` | `FilePreviewAction[]` | 否 | - | 自定义操作按钮列表，渲染在弹窗底部 |
| `enableBackup` | `boolean` | 否 | `false` | 是否显示“云端同步”备份状态动作按钮 |
| `isCloudBackedUp` | `boolean` | 否 | `false` | 仅当 `enableBackup` 为 `true` 时，指示云端是否已备份成功 |
| `onBackup` | `(filename: string) => void` | 否 | - | 点击“云端备份”按钮时的触发事件 |
| `onLocate` | `(filename: string) => void` | 否 | - | 点击“定位目录”按钮时的触发事件 |

### `FilePreviewAction` 结构
* `label: string` - 按钮文案。
* `icon: string` - 按钮的 Carbon 矢量图标 Class。
* `onClick: (filename: string, url?: string) => void` - 点击时的回调。

