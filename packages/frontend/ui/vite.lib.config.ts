/**
 * vite.lib.config.ts —— @xmcore/ui npm 库构建配置
 *
 * 目标：产出可发布的 dist（ESM），供外部用户 npm install 使用。
 *
 * ═══ 发布边界（依据 docs/standards/security.md 第 17 章 + 发布边界定义）═══
 *
 * 【内联打包】纯 UI 相关、无商业敏感数据的内部包：
 *   @xmcore/tokens（设计令牌）、@xmcore/theme（主题）、@xm/chart-core（图表数学）、@xm/brand（经 shim 裁剪）
 *
 * 【外部化】其余内部包不进公开包，由用户自行提供或走私有源：
 *   @xm/auth / @xm/auth-core（鉴权）、@xm/pay-gate（支付）、@xm/shell（桌面壳）、
 *   @xm/request / @xm/logger / @xm/cache / @xm/rtc-core / @xm/soundkit-synth / @xmcore/utils
 */
import { defineConfig } from 'vite'
import solid from '@solidjs/vite-plugin'
import { resolve } from 'node:path'

const __dirname = import.meta.dirname

/**
 * 单入口构建开关。
 * scripts/build-lib.mjs 会连续启动两个独立的 vite build 进程，
 * 分别以 XM_BUILD_ENTRY=index / fx 运行，使两个入口拥有完全独立的
 * chunk 图 —— 从而保证 three（可选 peer）绝不会污染主入口。
 */
const ONLY_ENTRY = process.env.XM_BUILD_ENTRY

const ALL_ENTRIES: Record<string, string> = {
  index: resolve(__dirname, 'src/index.ts'),
  fx: resolve(__dirname, 'src/fx/index.ts')
}

const entries = ONLY_ENTRY
  ? { [ONLY_ENTRY]: ALL_ENTRIES[ONLY_ENTRY] }
  : ALL_ENTRIES

export default defineConfig({
  plugins: [solid()],

  resolve: {
    alias: [
      // ⭐ 发布裁剪：用脱敏版替换含商业数据的内部包
      // 剔除 137 个产品的 description / inspiration / 端口规划等商业资产

      // 1) @xm/brand —— theme config 完整产品注册表
      { find: /^@xm\/brand$/, replacement: resolve(__dirname, 'publish-shim/brand.ts') },

      // 2) @xmcore/theme —— colorHelper 内部直接 import theme config，绕过 brand alias
      { find: /^@xm\/theme$/, replacement: resolve(__dirname, 'publish-shim/theme.ts') },
      { find: /^@xm\/theme\/css$/, replacement: resolve(__dirname, '../theme/src/style.css') },

      /**
       * 3) 源码级回抛入口 → 空模块（仅构建 index 入口时生效）
       *
       * src/index.ts 为了服务 workspace 内部产品，回抛了 fx（three 可选 peer）
       * 与 ecosystem（依赖内部私有包）。公开包不能包含这两类内容，
       * 构建 index 时把它们替换为空模块即可：
       *   - dist/index.js 保持零 three、零私有包导入
       *   - 3D 能力仍通过独立的 dist/fx.js 分发
       *   - 源码层产品（xm-ui 官网等）照常 from '@xmcore/ui' 使用全部符号
       */
      ...(ONLY_ENTRY === 'fx'
        ? []
        : [
            {
              find: /^\.\/fx\/index$|^\.\/fx\/index\.ts$|(^|\/)src\/fx\/index(\.ts)?$/,
              replacement: resolve(__dirname, 'publish-shim/empty.ts')
            },
            {
              find: /^\.\/ecosystem\/index$|^\.\/ecosystem\/index\.ts$|(^|\/)src\/ecosystem\/index(\.ts)?$/,
              replacement: resolve(__dirname, 'publish-shim/empty.ts')
            }
          ]),

      /**
       * 3) 生态私有包 → 发布期空实现（关键修复）
       *
       * @xm/auth / @xm/request / @xm/pay-gate / @xm/shell / @xm/cache /
       * @xm/logger / @xm/rtc-core / @xm/soundkit-synth / @xm/eco 只存在于
       * 内网 workspace，npm 上并不存在。公开产物若保留对它们的裸 ES ESM 导入，
       * 外部用户构建期必然 "Could not resolve"（@xmcore/ui@1.0.2 的双重事故）。
       *
       * 这里统一 alias 到 ecosystem-stub：纯 UI 组件拿到安全默认值可以正常工作，
       * 内部专属能力（支付/鉴权/RTC）被调用时给出明确提示而非静默失败。
       */
      {
        find: /^@xm\/(auth|auth-core|pay-gate|shell|request|logger|cache|rtc-core|soundkit-synth|eco)(\/.*)?$/,
        replacement: resolve(__dirname, 'publish-shim/ecosystem-stub.ts')
      }
    ]
  },

  build: {
    lib: {
      // 单次构建只产出 ONE 个入口，由 XM_BUILD_ENTRY 控制（见文件头说明）
      entry: entries,
      name: 'XmUI',
      formats: ['es'],
      fileName: (_format, entryName) => `${entryName}.js`
    },
    rollupOptions: {
      /**
       * 外部依赖：不进包，由用户项目提供
       *
       * 分两类：
       * 1. 第三方公开包（solid-js / three 等）—— 常规 peer 依赖
       * 2. 生态内部包（@xm/auth 等）—— 涉及商业鉴权，不随公开包分发
       */
      external: [
        // ── 第三方公开依赖 ──
        'solid-js',
        /^solid-js\//,
        /^@solidjs\//,
        'three',
        /^three\//,
        'maplibre-gl',
        'pmtiles',
        'pinyin-pro',
        /^@tauri-apps\//,

        /**
         * ── 生态内部包 ──
         *
         * 【2026-11-30 事故复盘】@xmcore/ui@1.0.2 发布后外部用户完全不可用：
         * 1) peerDependencies 残留 pnpm 私有 `catalog:` 协议 → npm install 直接
         *    EUNSUPPORTEDPROTOCOL，用户连装都装不上；
         * 2) @xm/auth、@xm/cache、@xm/request 等私有包被内联后仍留裸 ESM import，
         *    而发布清单不可能声明它们（npm 上不存在）→ 用户构建期 "Could not resolve"；
         * 3) 产物里还存在 `import ... from "@xmcore/ui"` 的自引用，形成循环依赖。
         *
         * 【当前策略】这些私有包 **不再 external**，而是由上方 resolve.alias
         * 统一替换为 publish-shim/ecosystem-stub.ts 空实现并内联进产物。
         * external 只能"不打包"，却无法消除产物里的 import 语句 ——
         * 唯有 alias 才能在构建期真正把它们从产物中抹掉。
         *
         * 自引用 @xmcore/ui 必须 external：它是循环导入，内联会直接爆栈。
         */
        '@xmcore/ui',
        /^@xm\/ui\//,
        // 注意：@xmcore/tokens 与 @xm/chart-core 属于纯 UI 资产（设计令牌/图表数学），
        // 必须 **内联** 进产物，绝不能 external —— 它们是 @xmcore/ui 的样式与图表基础。

        // ── Node 内置 ──
        'node:fs',
        'node:path',
        'node:crypto'
      ]
    },
    // 关闭 sourcemap：避免外部用户通过 map 还原完整源码
    sourcemap: false,
    /**
     * 剥离全部注释。
     *
     * 【安全动因】产物此前的 JSDoc 注释里残留了大量内部信息：
     *   - 内部包名：@xm/auth、@xm/pay-gate、@xm/rtc-core 等 13 个
     *   - 内部产品 Key 与其用途：xmcore-bot、xm-dragonscale、xm-mashangchaqi、
     *     xm-sentinel 及端口号规划
     *   - 生态架构说明："沉淀至 @xmcore/ui 公共生态"等内部演进记录
     * 这些对使用者毫无价值，却等于对外公开了商业版图与技术架构。
     *
     * 注：esbuild 的 legalComments:'none' 只影响 legal 注释，
     * 普通 JSDoc 必须用 drop 才能去掉。
     */
    esbuild: {
      legalComments: 'none',
      drop: ['debugger'],
    },
    /**
     * 只压缩空白、不混淆标识符。
     *
     * 【安全动因】产物此前完整保留源码 JSDoc，其中残留大量内部信息：
     *   - 13 个内网包名（@xm/auth、@xm/pay-gate、@xm/rtc-core…）
     *   - 内部产品 Key 及用途（xmcore-bot、xm-dragonscale、xm-sentinel）与端口规划
     *   - 生态演进记录（"沉淀至 @xmcore/ui 公共生态"等）
     * 这些对使用者零价值，却等同于对外公开商业版图与技术架构。
     *
     * 选择 whitespace 而非 ourselves 处理的原因：
     * 手写正则剥离注释会破坏正则字面量里的 // （如 /^https?:\/\//），
     * 造成产物语法错误。必须交给构建器自己的解析器处理。
     * whitespace 会移除全部注释、保留变量名与结构，兼顾可读性与安全。
     */
    minify: 'whitespace',
    target: 'es2022',
    outDir: 'dist',
    // 仅主入口构建时清空；fx 二次构建需保留 index 产物
    emptyOutDir: process.env.XM_KEEP_OUTDIR !== '1',
    reportCompressedSize: false,
    chunkSizeWarningLimit: 5000
  }
})
