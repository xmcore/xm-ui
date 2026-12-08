<div align="center">

<img src="https://unpkg.com/@xmcore/ui@latest/docs/logo.svg" alt="星码UI" width="96" height="96" />

# 星码UI · @xmcore/ui

**商业级 SolidJS 2.0 原子组件库 · 纯净浅色设计系统 · 对 AI 原生友好**

[![npm version](https://img.shields.io/npm/v/@xmcore/ui?style=flat-square&color=2f7ef6)](https://www.npmjs.com/package/@xmcore/ui)
[![npm downloads](https://img.shields.io/npm/dm/@xmcore/ui?style=flat-square&color=2f7ef6)](https://www.npmjs.com/package/@xmcore/ui)
[![license](https://img.shields.io/npm/l/@xmcore/ui?style=flat-square&color=2f7ef6)](./LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-ready-2f7ef6?style=flat-square)](https://www.typescriptlang.org/)

[官方网站](https://xmcore.top/xm-ui/) · [组件文档](https://xmcore.top/xm-ui/) · [更新日志](https://xmcore.top/xm-ui/changelog) · [问题反馈](https://github.com/bbgouzi123/xm-core/issues)

</div>

---

## 特性

| | |
| :--- | :--- |
| **细粒度响应式** | 基于 SolidJS 无虚拟 DOM 架构，直接操作真实 DOM，组件更新不触发整树 diff。 |
| **纯净浅色设计系统** | 统一浅色基调：卡片纯白 `#ffffff`、背景浅灰 `#f9fafb`。无暗色模式、无毛玻璃。 |
| **零运行时样式** | UnoCSS 构建期生成样式，运行时零 CSS-in-JS 开销。换肤改一个 `--brand` 变量即可。 |
| **真三端自适应** | 内置 `useMobile()` 断点架构，桌面侧边栏在 `<768px` 自动转底部导航，320px 零横向滚动。 |
| **TypeScript** | 全量类型定义，IDE 自动补全开箱即用。 |
| **AI 原生友好** | 内置 MCP 服务器与 `llms.txt`，Cursor / Claude Code 可直接检索真实 Props 契约。 |

---

## 环境要求

| 依赖 | 版本 | 说明 |
| :--- | :--- | :--- |
| Node.js | >= 20 | 构建期需要 |
| solid-js | 2.0.4 | peer 依赖，需自行安装 |
| unocss | 66.9.2+ | **必需**，组件样式由 UnoCSS 原子类构成 |

> 未接入 UnoCSS 时，组件会渲染为**无样式裸 DOM**。请务必按下文配置官方预设。

---

## 安装

```bash
pnpm add @xmcore/ui
# 或
npm install @xmcore/ui
# 或
yarn add @xmcore/ui
```

同时安装必要 peer 依赖：

```bash
pnpm add solid-js unocss
```

---

## 快速开始

### 1. 接入官方 UnoCSS 预设（必需）

组件使用 UnoCSS 原子类书写样式，必须让构建器识别这些类名：

```ts
// uno.config.ts
import presetXmUi from '@xmcore/ui/preset'
import { defineConfig } from 'unocss'

export default defineConfig({
  presets: [presetXmUi()],
})
```

预设已内置 `presetUno`、`presetIcons`（carbon / ri 图标集）、`presetTypography`，
并包含组件内部动态类名的 safelist，无需额外配置。

如需换品牌色：

```ts
presetXmUi({ brandColor: '#00d26a' })
```

### 2. 引入组件样式

```ts
// main.tsx / index.tsx
import '@xmcore/ui/style.css'
```

### 3. 使用组件

```tsx
import { Button, Input, Card } from '@xmcore/ui'

export default function App() {
  return (
    <Card title="快速开始" headerIcon="i-carbon-rocket">
      <div class="flex flex-col gap-3 p-4">
        <Input
          placeholder="请输入内容..."
          prefixIcon="i-carbon-search"
          clearable
        />
        <Button
          variant="primary"
          size="sm"
          onClick={() => console.log('clicked')}
        >
          提交
        </Button>
      </div>
    </Card>
  )
}
```

---

## 3D 视效组件（可选）

主入口 `@xmcore/ui` 零 `three.js` 依赖，开箱即用。3D 视效组件位于独立子路径
`@xmcore/ui/fx`，仅有需要时才安装 `three`：

```bash
pnpm add three@0.185.1
```

```tsx
import { RemoteGlobe, MediaCube3D, CanvasEffect } from '@xmcore/ui/fx'
```

包含的组件：`RemoteGlobe`、`RemoteArtifactStage`、`MediaCube3D`、`SpatialCineSphere`、
`PersonaGalaxy3D`、`CanvasEffect`、`AsciiObject` / `GlassObject` / `LiquidObject` 等。

---

## 组件概览

组件按能力分类，完整清单与 Props 见[在线文档](https://xmcore.top/xm-ui/)。
包内 `docs/llms.txt` 提供全量索引，`docs/manifest.json` 提供结构化契约。

| 分类 | 代表组件 |
| :--- | :--- |
| **通用基础** | `Button` `IconButton` `Tag` `Badge` `Avatar` `Card` `Divider` |
| **表单输入** | `Input` `Select` `Checkbox` `Switch` `RadioGroup` `DatePicker` `RangeSlider` `Upload` `Form` |
| **数据展示** | `Table` `ProTable` `TreeView` `Timeline` `Progress` `Empty` `Skeleton` `Calendar` |
| **反馈交互** | `Dialog` `Drawer` `Popconfirm` `Tooltip` `Toast` `Alert` `Notification` |
| **导航布局** | `Tabs` `SegmentedControl` `Steps` `Collapse` `Pagination` `Sidebar` `SplitPane` |
| **媒体特效** | `VideoPlayer` `Image` `AudioWave` `SpectrumVisualizer` `ScreenCapture` |
| **3D 视效** | 独立入口 `@xmcore/ui/fx`：`RemoteGlobe` `MediaCube3D` `SpatialCineSphere` `CanvasEffect` |
| **图表可视化** | `XmChart` `XmLine` `XmBar` `XmPie` |
| **商业高阶** | `PricingCard` `StandardPrivilegeView` `RedeemBox` |

> 运行 `list_components`（MCP）或阅读 `docs/llms.txt` 可获取当前版本的准确组件清单。

### 精选热门 Top 10 组件（与官网展示顺序同步）

> 💡 npm 页面出于安全策略限制，不支持运行交互式组件；如需实时把玩或调参，请点击下方对应组件的「在线交互预览」，或直接复制源码引入体验。

| 排名 | 组件 | 中文名 | 核心能力 | 在线交互 |
| :---: | :--- | :--- | :--- | :--- |
| 1 | `RechargeTierChart` | 阶梯充值柱状图 | 支持拖拽滚动、点击编辑与右键菜单的商业阶梯满赠可视化图表 | [在线预览](https://xmcore.top/xm-ui/component/recharge-tier-chart) |
| 2 | `FluidFiberDownload` | 水冷光纤下载矩阵 | 柔性发光水冷光纤与透明水晶微拟物下载任务进度矩阵 | [在线预览](https://xmcore.top/xm-ui/component/fluid-fiber-download) |
| 3 | `StealthBlackHoleCanvas` | 黑洞引力透镜画布 | 具备吸积盘流光与时空扭曲效果的隐身黑洞 Canvas 引擎 | [在线预览](https://xmcore.top/xm-ui/component/stealth-black-hole) |
| 4 | `OrbitRing` | 星环轨道头像框 | 围绕中心节点或头像持续旋转的粒子星环装饰器 | [在线预览](https://xmcore.top/xm-ui/component/orbit-ring) |
| 5 | `WechatMessageBubble` | 微信高保真消息气泡 | 支持文本、图片、文件、引用与状态指示器的高保真 IM 消息气泡 | [在线预览](https://xmcore.top/xm-ui/component/wechat-message-bubble) |
| 6 | `VinylController` | 黑胶唱片播控台 | 集成黑胶旋转、上一首/下一首与粒子光晕的沉浸式音乐控制台 | [在线预览](https://xmcore.top/xm-ui/component/vinyl-controller) |
| 7 | `HoldScrubDots` | 图集滑动点线进度条 | 铺满底部的分段进度线条，支持按住左右滑动跟手切图 | [在线预览](https://xmcore.top/xm-ui/component/holdscrubdots) |
| 8 | `VerticalSwipeFeed` | 竖向全屏滑动切换容器 | 支持滚轮步进、方向键与跟手上下拖拽的竖向三帧切换容器 | [在线预览](https://xmcore.top/xm-ui/component/verticalswipefeed) |
| 9 | `HeartTrafficLights` | 爱心红绿灯 | 立体爱心形态窗口控制灯，支持拟物高光/扁平/线框与心跳律动 | [在线预览](https://xmcore.top/xm-ui/component/heart-traffic-lights) |
| 10 | `ArcActionTrigger` | 环形流光交互枢纽 | 大圆半透明外环 + 中心图标 + 隙缝环形动态旋转提示文字按钮 | [在线预览](https://xmcore.top/xm-ui/component/arc-action-trigger) |

---

## 设计令牌

所有视觉参数通过 CSS 变量控制，支持运行时换肤：

| 令牌 | 默认值 | 说明 |
| :--- | :--- | :--- |
| `--brand` | `#2f7ef6` | 品牌主色 |
| `--brand-10` / `--brand-20` | 品牌色 10% / 20% | 浅底与描边 |
| `--text-primary` | `#1A1A2E` | 主文字 |
| `--text-secondary` | `#4A4A6A` | 次要文字 |
| `--bg-base` | `#f9fafb` | 页面底色 |
| `--bg-card` | `#ffffff` | 卡片底色 |
| `--border` | `#e5e7eb` | 边框 |
| `--success` / `--danger` / `--warning` / `--info` | — | 语义状态色 |

```tsx
import { setThemeColor } from '@xmcore/ui'

// 运行时切换品牌色（自动派生全部透明度令牌）
setThemeColor('#00d26a')
```

---

## AI 集成（MCP）

本包内置 MCP（Model Context Protocol）服务器，让 Cursor、Claude Code、Cline、
Continue 等 AI 客户端直接读取真实组件契约，生成代码不再臆造 Props。

**配置方式**（以 Claude Code / Cursor 的 `mcpServers` 为例）：

```json
{
  "mcpServers": {
    "xm-ui": {
      "command": "npx",
      "args": ["-y", "@xmcore/ui", "mcp"]
    }
  }
}
```

**可用工具**：

| 工具 | 作用 |
| :--- | :--- |
| `search_components` | 中英文关键词搜索组件（如"弹窗""下拉"） |
| `get_component_api` | 获取完整 Props 契约（类型、必填、中文说明） |
| `get_component_example` | 获取可运行的示例代码 |
| `list_components` | 按分类列出全部组件 |
| `get_design_tokens` | 获取设计令牌与换肤方法 |
| `check_usage_rules` | 获取强制使用铁律，避免违规写法 |

**无 MCP 时的替代方案**：直接让 AI 读取包内的 `docs/llms.txt`
（[llmstxt.org](https://llmstxt.org/) 规范索引），再按需读取 `docs/llms/components/<组件名>.md`。

---

## 常见问题

**组件渲染出来没有样式？**
未接入 UnoCSS 官方预设。请按"快速开始"第 1 步配置 `uno.config.ts`。

**报错 `Cannot find module '@tauri-apps/api/core'`？**
部分组件（文件选择、桌面集成）依赖 Tauri 环境。纯 Web 项目请安装可选 peer 依赖，
或避免使用这些组件：

```bash
pnpm add @tauri-apps/api
```

**报错 peer 依赖版本不匹配？**
本包锁定 solid-js `2.0.4`。请与包版本保持一致，避免响应式运行时冲突。

---

## 安全与问题反馈

- 发现安全漏洞请勿公开提交 Issue，请邮件联系维护者。
- 常规问题请提交至 [GitHub Issues](https://github.com/bbgouzi123/xm-core/issues)。

---

## 授权与赞助

本项目采用 **MIT License**，详见 [LICENSE](./LICENSE)。

全部源代码永久开源免费，包括所有高阶组件。无营收门槛、无授权限制、无功能阉割。

如果本项目对你的产品有帮助，欢迎[赞助支持](https://xmcore.top/xm-ui/privilege)持续维护。
赞助为自愿行为，不影响任何功能的使用权。

---

<div align="center">

**[星码行空](https://xmcore.top)** · 让每个产品都拥有专业级的设计系统

</div>
