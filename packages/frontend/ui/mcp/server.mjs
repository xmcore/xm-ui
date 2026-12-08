#!/usr/bin/env node
/**
 * mcp/server.mjs —— @xmcore/ui 官方 MCP 服务器（随包分发，支持 npx）
 *
 * 设计目标：让 Cursor / Claude Code / Cline / Continue 等 AI 客户端
 * 直接"认识"本组件库，生成可用代码时不再臆造 props 或写出原生标签。
 *
 * 接入方式（用户在 AI 客户端配置）：
 *   {
 *     "mcpServers": {
 *       "xm-ui": { "command": "npx", "args": ["-y", "@xmcore/ui", "mcp"] }
 *     }
 *   }
 *
 * 数据源：同包内 docs/manifest.json（构建期由 gen-docs-manifest.mjs 从
 * 真实组件源码解析生成），因此 AI 看到的契约与已安装版本严格一致，
 * 不存在"文档写了但包里没有"的漂移。
 *
 * 协议：JSON-RPC 2.0 over stdio，零第三方依赖。
 */
import { readFileSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import readline from 'node:readline'

const __dirname = dirname(fileURLToPath(import.meta.url))
const PKG_ROOT = join(__dirname, '..')
const MANIFEST_PATH = join(PKG_ROOT, 'docs', 'manifest.json')

const SERVER_INFO = { name: 'xm-ui-mcp', version: '2.0.0' }
const PROTOCOL_VERSION = '2024-11-05'

// ── 载入契约 ──
let manifest
try {
  manifest = JSON.parse(readFileSync(MANIFEST_PATH, 'utf8'))
} catch (err) {
  // 契约缺失时不得静默降级为空清单：宁可明确报错，也不给 AI 假信息
  process.stderr.write(
    `[xm-ui-mcp] 无法载入组件契约: ${MANIFEST_PATH}\n` +
      `  原因: ${err.message}\n` +
      `  请重新安装 @xmcore/ui，或运行 npm run build:lib 生成契约。\n`,
  )
  process.exit(1)
}

const COMPONENTS = manifest.components || []
const BY_NAME = new Map(COMPONENTS.map((c) => [c.name.toLowerCase(), c]))
const CATEGORIES = manifest.categories || {}

/** 中文能力关键词 → 组件名，让 AI 能用中文意图检索 */
const CN_ALIASES = {
  按钮: ['Button', 'IconButton'],
  输入框: ['Input', 'Textarea', 'PasswordInput'],
  下拉: ['Select', 'TreeSelect'],
  选择器: ['Select', 'DatePicker', 'TimePicker', 'Cascader'],
  日期: ['DatePicker', 'DateRangePicker'],
  时间: ['TimePicker'],
  复选: ['Checkbox'],
  开关: ['Switch'],
  单选框: ['RadioGroup', 'SegmentedControl'],
  滑块: ['RangeSlider'],
  表格: ['Table', 'ProTable'],
  弹窗: ['Dialog'],
  对话框: ['Dialog'],
  确认: ['Popconfirm', 'Dialog'],
  提示: ['Tooltip', 'Toast'],
  抽屉: ['Drawer'],
  标签: ['Tag', 'Badge'],
  头像: ['Avatar', 'AvatarGroup'],
  卡片: ['Card', 'SettingCard'],
  上传: ['Upload', 'AvatarUpload'],
  分页: ['Pagination'],
  步骤: ['Steps'],
  折叠: ['Collapse'],
  图表: ['XmChart', 'XmLine', 'XmBar', 'XmPie'],
  地图: ['TiangongMap'],
  播放器: ['VideoPlayer', 'PlayerControlBar'],
  音频: ['AudioWave', 'SpectrumVisualizer', 'VolumeWidget'],
  黑胶: ['VinylDisc', 'VinylController'],
  图片: ['Image', 'MediaGrid'],
  骨架: ['Skeleton'],
  空状态: ['Empty'],
  导航: ['Sidebar', 'MobileTabBar', 'Tabs'],
  标签页: ['Tabs', 'SegmentTabs', 'SegmentedControl'],
  定价: ['PricingCard'],
  特权: ['StandardPrivilegeView'],
  支付: ['PricingCard', 'UpgradeModal'],
}

function toText(text) {
  return { content: [{ type: 'text', text }] }
}

function escapeMd(text) {
  return String(text ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ')
}

function formatProps(props) {
  if (!props || !props.length) return '（该组件未声明 Props 接口，按原生属性透传）'
  const rows = props.map(
    (p) =>
      `| \`${p.name}\` | \`${escapeMd(p.type).slice(0, 160)}\` | ${p.required ? '是' : '否'} | ${escapeMd(p.description || '').slice(0, 160)} |`,
  )
  return ['| Prop | 类型 | 必填 | 说明 |', '| :--- | :--- | :--- | :--- |', ...rows].join('\n')
}

/** 简易相关性打分：名称命中 > 分类命中 > 描述命中 */
function scoreComponent(comp, terms) {
  const name = comp.name.toLowerCase()
  const cat = comp.category || ''
  const descText = comp.props
    .map((p) => `${p.name} ${p.description || ''} ${p.type}`)
    .join(' ')
    .toLowerCase()

  let score = 0
  for (const term of terms) {
    const t = term.toLowerCase()
    if (!t) continue
    if (name === t) score += 100
    else if (name.includes(t)) score += 40
    if (cat.includes(t)) score += 10
    if (descText.includes(t)) score += 5
    // Prop 名精确命中，说明该组件确实提供此能力
    if (comp.props.some((p) => p.name.toLowerCase() === t)) score += 15
  }
  return score
}

// ── 工具定义 ──
const TOOLS = [
  {
    name: 'search_components',
    description:
      '按中文或英文关键词搜索 @xmcore/ui 组件。支持"按钮""弹窗""表格"等中文意图词，也支持 Button / Dialog 等英文名。返回名称、分类与用途。',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: '搜索关键词，中文或英文均可' },
        limit: { type: 'number', description: '最多返回条数，默认 10' },
      },
      required: ['query'],
    },
  },
  {
    name: 'get_component_api',
    description:
      '获取指定组件的完整 Props 契约（属性名、类型、是否必填、中文说明）与 import 语句。写组件代码前应调用此工具确认属性。',
    inputSchema: {
      type: 'object',
      properties: { name: { type: 'string', description: '组件名，如 Button' } },
      required: ['name'],
    },
  },
  {
    name: 'list_components',
    description: '按分类列出全部组件，或不传参数查看分类概览。',
    inputSchema: {
      type: 'object',
      properties: { category: { type: 'string', description: '分类名，如"表单输入"。留空则返回分类概览' } },
    },
  },
  {
    name: 'get_component_example',
    description: '获取指定组件的可运行使用示例代码（含正确的 import 与常用 Props 组合）。',
    inputSchema: {
      type: 'object',
      properties: { name: { type: 'string', description: '组件名，如 Button' } },
      required: ['name'],
    },
  },
  {
    name: 'get_design_tokens',
    description: '获取设计令牌（品牌色、文字色、背景色、边框等 CSS 变量）与换肤方法。',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'check_usage_rules',
    description:
      '获取本组件库的强制使用铁律（禁止原生标签、尺寸规范、二次确认、零 Emoji 等）。生成 UI 代码前应调用以避免违规写法。',
    inputSchema: { type: 'object', properties: {} },
  },
]

const DESIGN_TOKENS = `# 设计令牌（CSS 变量）

| 令牌 | 默认值 | 说明 |
| :--- | :--- | :--- |
| \`--brand\` | #2f7ef6 | 品牌主色 |
| \`--brand-10\` | 品牌色 10% 透明 | 浅底/选中态背景 |
| \`--brand-20\` | 品牌色 20% 透明 | 描边/悬停态 |
| \`--text-primary\` | #1A1A2E | 主文字 |
| \`--text-secondary\` | #4A4A6A | 次要文字 |
| \`--bg-base\` | #f9fafb | 页面底色 |
| \`--bg-card\` | #ffffff | 卡片底色 |
| \`--border\` | #e5e7eb | 边框 |
| \`--success\` / \`--danger\` / \`--warning\` / \`--info\` | — | 语义状态色（各含 -10/-20/-rgb） |

## 换肤

\`\`\`ts
import { setThemeColor } from '@xmcore/ui'
setThemeColor('#00d26a') // 自动派生全部透明令牌
\`\`\`

## 使用约束
- 主题高亮必须绑定 \`var(--brand)\` / \`var(--brand-10)\` / \`var(--brand-20)\`
- 禁止在类名中硬编码调色板颜色（如 \`bg-emerald-600\`）
- 透明度禁止斜杠语法 \`bg-brand/10\`，必须用 \`bg-[var(--brand-10)]\``

/** 生成示例代码 */
function buildExample(comp) {
  const props = comp.props || []
  const pick = (n) => props.find((p) => p.name === n)
  const lines = []

  if (pick('variant') || pick('size')) {
    lines.push(
      `<Button variant="primary" size="sm" onClick={() => console.log('clicked')}>`,
      `  提交`,
      `</Button>`,
    )
  } else if (pick('options')) {
    lines.push(
      `<Select`,
      `  options={[{ label: '选项一', value: 'a' }]}`,
      `  value={value()}`,
      `  onChange={setValue}`,
      `/>`,
    )
  } else if (pick('open') || pick('isOpen')) {
    lines.push(
      `<Dialog`,
      `  open={open()}`,
      `  title="示例标题"`,
      `  okText="确定"`,
      `  cancelText="取消"`,
      `  onOk={handleOk}`,
      `  onClose={() => setOpen(false)}`,
      `>`,
      `  示例内容`,
      `</Dialog>`,
    )
  } else if (pick('columns')) {
    lines.push(
      `<Table`,
      `  columns={columns}`,
      `  dataSource={rows()}`,
      `  rowKey="id"`,
      `/>`,
    )
  } else {
    const required = props.filter((p) => p.required).slice(0, 3)
    const attrs = required.map((p) => {
      if (/=>|\)\s*=>/.test(p.type) || p.type.includes('=>')) return `${p.name}={() => {}}`
      if (p.type === 'boolean') return p.name
      if (/\[\]/.test(p.type)) return `${p.name}={[]}`
      if (p.type === 'string') return `${p.name}="demo"`
      if (p.type === 'number') return `${p.name}={0}`
      return `${p.name}={/* ${p.type} */}`
    })
    const samples = props.filter((p) => !p.required && (p.type === 'string' || p.type === 'boolean')).slice(0, 2)
    for (const p of samples) {
      attrs.push(p.type === 'boolean' ? p.name : `${p.name}="demo"`)
    }
    lines.push(`<${comp.name}${attrs.length ? '\n  ' + attrs.join('\n  ') : ''}\n/>`)
  }

  return [
    comp.usage,
    '',
    '```tsx',
    lines.join('\n'),
    '```',
  ].join('\n')
}

// ── 工具分发 ──
function handleToolCall(name, args = {}) {
  switch (name) {
    case 'search_components': {
      const query = String(args.query || '').trim()
      if (!query) return toText('请提供搜索关键词。')
      const limit = Math.min(Number(args.limit) || 10, 50)

      const terms = new Set(query.toLowerCase().split(/[\s,，、]+/).filter(Boolean))
      // 中文别名展开
      for (const [cn, names] of Object.entries(CN_ALIASES)) {
        if (query.includes(cn)) for (const n of names) terms.add(n.toLowerCase())
      }

      const scored = COMPONENTS.map((c) => ({ c, s: scoreComponent(c, terms) }))
        .filter((x) => x.s > 0)
        .sort((a, b) => b.s - a.s)
        .slice(0, limit)

      if (!scored.length) {
        return toText(`未找到匹配"${query}"的组件。可先调用 list_components 查看分类概览。`)
      }
      const body = scored
        .map(({ c }) => `- **${c.name}**（${c.category}）· Props ${c.props.length} 个`)
        .join('\n')
      return toText(`# 搜索"${query}"，命中 ${scored.length} 个组件\n\n${body}`)
    }

    case 'get_component_api': {
      const comp = BY_NAME.get(String(args.name || '').toLowerCase())
      if (!comp) return toText(`未找到组件 ${args.name}。请用 search_components 检索正确的组件名。`)
      return toText(
        [
          `# ${comp.name}`,
          '',
          `- 分类：${comp.category}`,
          `- 引入：\`${comp.usage}\``,
          `- 文档：${manifest.docs}`,
          '',
          '## Props',
          '',
          formatProps(comp.props),
        ].join('\n'),
      )
    }

    case 'list_components': {
      const cat = args.category
      if (!cat) {
        const overview = Object.entries(CATEGORIES)
          .map(([k, v]) => `- **${k}**：${v.length} 个`)
          .join('\n')
        return toText(
          `# ${manifest.displayName} 组件分类（共 ${COMPONENTS.length} 个）\n\n${overview}\n\n传入 category 参数可展开某一分类的完整组件列表。`,
        )
      }
      const names = CATEGORIES[cat]
      if (!names) return toText(`未找到分类"${cat}"。可用分类：${Object.keys(CATEGORIES).join('、')}`)
      return toText(`# ${cat}（${names.length} 个）\n\n${names.map((n) => `- ${n}`).join('\n')}`)
    }

    case 'get_component_example': {
      const comp = BY_NAME.get(String(args.name || '').toLowerCase())
      if (!comp) return toText(`未找到组件 ${args.name}。请用 search_components 检索正确的组件名。`)
      return toText(`# ${comp.name} 使用示例\n\n${buildExample(comp)}`)
    }

    case 'get_design_tokens':
      return toText(DESIGN_TOKENS)

    case 'check_usage_rules': {
      const rules = (manifest.usageRules || [])
        .map((r, i) => `${i + 1}. ${r.rule}${r.replacement ? `（替代：${r.replacement.join(' / ')}）` : ''}`)
        .join('\n')
      return toText(`# ${manifest.displayName} 强制使用铁律\n\n${rules}`)
    }

    default:
      return { isError: true, content: [{ type: 'text', text: `未知工具: ${name}` }] }
  }
}

// ── JSON-RPC 主循环 ──
function send(msg) {
  process.stdout.write(JSON.stringify(msg) + '\n')
}

const rl = readline.createInterface({ input: process.stdin, terminal: false })

rl.on('line', (line) => {
  const trimmed = line.trim()
  if (!trimmed) return

  let req
  try {
    req = JSON.parse(trimmed)
  } catch {
    send({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } })
    return
  }

  const { id, method, params } = req

  // 通知类消息不需要响应
  if (method === 'notifications/initialized' || method === 'notifications/cancelled') return

  try {
    switch (method) {
      case 'initialize':
        send({
          jsonrpc: '2.0',
          id,
          result: {
            protocolVersion: PROTOCOL_VERSION,
            capabilities: { tools: {} },
            serverInfo: SERVER_INFO,
          },
        })
        return

      case 'ping':
        send({ jsonrpc: '2.0', id, result: {} })
        return

      case 'tools/list':
        send({ jsonrpc: '2.0', id, result: { tools: TOOLS } })
        return

      case 'tools/call':
        send({
          jsonrpc: '2.0',
          id,
          result: handleToolCall(params?.name, params?.arguments || {}),
        })
        return

      default:
        send({ jsonrpc: '2.0', id, error: { code: -32601, message: `Method not found: ${method}` } })
    }
  } catch (err) {
    send({
      jsonrpc: '2.0',
      id,
      error: { code: -32603, message: `Internal error: ${err.message}` },
    })
  }
})
