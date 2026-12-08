/**
 * CodeBlock —— 语法高亮代码块零件
 *
 * 全生态统一代码展示零件，用于文档站与开发者指南。
 * 设计决策：零第三方依赖（不引入 shiki/prism/highlight.js），
 * 采用轻量正则分词高亮，杜绝包体膨胀，保持 UnoCSS 零运行时原则。
 *
 * 遵循铁律 8（品牌令牌）、铁律 9（纯净浅色）、铁律 19（零原生控件）、铁律 35（≤ 300 行）。
 */
import { createSignal, createMemo, For, Show } from '../utils/solidCompat';
import { toast } from './Toast';
import { Icon } from './Icon';
import { IconButton } from './IconButton';
import { Kbd } from './Kbd';
import { writeSystemClipboardText } from '@xmcore/utils'

export interface CodeBlockProps {
  /** 源码内容 */
  code: string
  /** 语言标识：ts / tsx / js / jsx / bash / json / css / html / sql / rs / py */
  lang?: string
  /** 顶部标题（通常是文件名） */
  title?: string
  /** 是否显示行号，默认 true */
  showLineNumbers?: boolean
  /** 是否显示复制按钮，默认 true */
  copyable?: boolean
  /** 是否可折叠 */
  collapsible?: boolean
  /** 默认是否折叠（仅 collapsible 时生效） */
  defaultCollapsed?: boolean
  /** 最大高度，超出滚动，如 '400px' */
  maxHeight?: string
  /** 高亮行号（1-based），用于强调 */
  highlightLines?: number[]
  class?: string
}

type TokenType =
  | 'comment'
  | 'string'
  | 'number'
  | 'keyword'
  | 'function'
  | 'tag'
  | 'attr'
  | 'operator'
  | 'plain'

interface Token {
  type: TokenType
  value: string
}

/** 各语言关键字表（精简版，覆盖常用） */
const KEYWORDS: Record<string, string[]> = {
  ts: ['import', 'from', 'export', 'default', 'const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while', 'interface', 'type', 'extends', 'implements', 'class', 'new', 'async', 'await', 'try', 'catch', 'finally', 'throw', 'typeof', 'instanceof', 'keyof', 'readonly', 'public', 'private', 'protected', 'static', 'void', 'null', 'undefined', 'true', 'false', 'this', 'super', 'as', 'satisfies', 'in', 'of', 'enum', 'declare', 'namespace'],
  bash: ['cd', 'ls', 'pnpm', 'npm', 'node', 'git', 'echo', 'export', 'sudo', 'rm', 'cp', 'mv', 'mkdir', 'cat', 'grep', 'curl', 'install', 'run', 'dev', 'build', 'add', 'pull', 'push', 'commit', 'checkout', 'clone'],
  json: ['true', 'false', 'null'],
  css: ['important', 'inherit', 'initial', 'unset', 'none', 'flex', 'grid', 'block', 'inline', 'absolute', 'relative', 'fixed', 'sticky'],
  sql: ['SELECT', 'FROM', 'WHERE', 'INSERT', 'INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE', 'CREATE', 'TABLE', 'INDEX', 'ON', 'CONFLICT', 'DO', 'NOTHING', 'JOIN', 'LEFT', 'RIGHT', 'INNER', 'GROUP', 'BY', 'ORDER', 'LIMIT', 'RETURNING', 'ALTER', 'DROP', 'PRIMARY', 'KEY', 'FOREIGN', 'REFERENCES', 'DEFAULT', 'NOT', 'NULL', 'INTEGER', 'TEXT', 'BOOLEAN', 'TIMESTAMPTZ', 'UUID', 'IF', 'EXISTS'],
  rs: ['fn', 'let', 'mut', 'pub', 'use', 'mod', 'struct', 'enum', 'impl', 'trait', 'match', 'if', 'else', 'for', 'while', 'loop', 'return', 'async', 'await', 'move', 'ref', 'self', 'Self', 'crate', 'super', 'as', 'where', 'const', 'static', 'unsafe', 'dyn']
};

const LANG_ALIAS: Record<string, string> = {
  ts: 'ts', typescript: 'ts', tsx: 'ts',
  js: 'ts', javascript: 'ts', jsx: 'ts',
  bash: 'bash', sh: 'bash', shell: 'bash', zsh: 'bash',
  json: 'json',
  css: 'css', scss: 'css',
  sql: 'sql',
  rs: 'rs', rust: 'rs'
};

/**
 * 轻量分词器：按优先级依次切分注释 / 字符串 / 数字 / 关键字 / 函数调用
 * 不使用完整 AST 解析，保证 0 依赖与毫秒级性能。
 */
function tokenize(code: string, lang: string): Token[][] {
  const norm = LANG_ALIAS[lang] || lang;
  const keywords = new Set(KEYWORDS[norm] || KEYWORDS.ts);
  const isBash = norm === 'bash';

  return code.split('\n').map((line) => {
    const tokens: Token[] = [];
    // 统一正则：注释 | 字符串 | 数字 | 标识符 | 其他
    const re = /(\/\/[^\n]*|#[^\n]*|\/\*[\s\S]*?\*\/)|(['"`])((?:\\.|(?!\2)[\s\S])*?)\2|(\b\d+(?:\.\d+)?\b)|([A-Za-z_$][\w$]*)|([^\sA-Za-z0-9_$]+|\s+)/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(line)) !== null) {
      if (m[0] === '') break;
      if (m[1]) {
        tokens.push({ type: 'comment', value: m[1] });
      } else if (m[2]) {
        tokens.push({ type: 'string', value: m[0] });
      } else if (m[4]) {
        tokens.push({ type: 'number', value: m[4] });
      } else if (m[5]) {
        const word = m[5];
        // bash 首个词若在命令表内也高亮
        if (keywords.has(word)) {
          tokens.push({ type: 'keyword', value: word });
        } else if (isBash && /^\s*$/.test(line.slice(0, m.index))) {
          tokens.push({ type: 'function', value: word });
        } else if (/^[A-Z]/.test(word)) {
          tokens.push({ type: 'tag', value: word });
        } else {
          tokens.push({ type: 'plain', value: word });
        }
      } else {
        tokens.push({ type: 'operator', value: m[6] });
      }
    }
    return tokens;
  });
}

const TOKEN_CLASS: Record<TokenType, string> = {
  comment: 'text-[var(--text-muted)] italic',
  string: 'text-[#0f7b3f]',
  number: 'text-[#b45309]',
  keyword: 'text-brand font-600',
  function: 'text-[#7c3aed]',
  tag: 'text-[#b45309]',
  attr: 'text-[#0369a1]',
  operator: 'text-[var(--text-secondary)]',
  plain: 'text-[var(--text-primary)]'
};

export function CodeBlock(props: CodeBlockProps) {
  const [collapsed, setCollapsed] = createSignal(Boolean(props.collapsible && props.defaultCollapsed))
  const [copied, setCopied] = createSignal(false)

  const lines = createMemo(() => tokenize(props.code || '', props.lang || 'ts'))
  const showLineNumbers = () => props.showLineNumbers !== false

  const handleCopy = async () => {
    try {
    await writeSystemClipboardText(props.code).then((ok) => { if (!ok) throw new Error('CLIPBOARD_WRITE_FAILED') })
      setCopied(true)
      toast.success('代码已复制')
      setTimeout(() => setCopied(false), 1600)
    } catch {
      toast.error('复制失败，请手动选择复制')
    }
  }

  return (
    <div class={`border border-[var(--border)] rounded-xl overflow-hidden bg-white text-left ${props.class || ''}`}>
      {/* 顶部标题栏 */}
      <Show when={props.title || props.lang}>
        <div class="flex items-center justify-between px-3 py-2 bg-[#f9fafb] border-b border-[var(--border)] gap-2">
          <div class="flex items-center gap-2 min-w-0">
            <Icon name="i-carbon-code" class="text-sm text-brand shrink-0" />
            <span class="text-[11px] font-mono font-600 text-[var(--text-primary)] truncate">
              {props.title || props.lang}
            </span>
            <span class="text-[9px] px-1.5 py-0.5 rounded bg-[var(--brand-10)] text-brand font-mono uppercase shrink-0">
              {props.lang || 'text'}
            </span>
          </div>
          <div class="flex items-center gap-1 shrink-0">
            <Show when={props.copyable !== false}>
              <IconButton
                icon={copied() ? 'i-carbon-checkmark' : 'i-carbon-copy'}
                size="xs"
                shape="square"
                variant="ghost"
                title={copied() ? '已复制' : '复制代码'}
                onClick={handleCopy}
              />
            </Show>
            <Show when={props.collapsible}>
              <IconButton
                icon={collapsed() ? 'i-carbon-chevron-down' : 'i-carbon-chevron-up'}
                size="xs"
                shape="square"
                variant="ghost"
                title={collapsed() ? '展开代码' : '收起代码'}
                onClick={() => setCollapsed(c => !c)}
              />
            </Show>
          </div>
        </div>
      </Show>

      {/* 代码主体 */}
      <Show when={!collapsed()}>
        <div
          class="overflow-auto xm-scrollbar"
          style={props.maxHeight ? { 'max-height': props.maxHeight } : {}}
        >
          <div class="py-2 font-mono text-[11px] leading-[1.65]">
            <For keyed={false} each={lines()}>
              {(tokens, idx) => {
                const lineNo = idx + 1
                const isHighlight = () => (props.highlightLines || []).includes(lineNo)
                return (
                  <div
                    class={`flex gap-3 px-3 ${isHighlight() ? 'bg-[var(--brand-10)]' : ''}`}
                  >
                    <Show when={showLineNumbers()}>
                      <span class="w-6 text-right text-[var(--text-muted)] select-none shrink-0 tabular-nums">
                        {lineNo}
                      </span>
                    </Show>
                    <span class="whitespace-pre flex-1 min-w-0">
                      <For keyed={false} each={tokens()}>
                        {(tk) => (
                          <span class={TOKEN_CLASS[(tk as Token).type]}>{(tk as Token).value}</span>
                        )}
                      </For>
                    </span>
                  </div>
                )
              }}
            </For>
          </div>
        </div>
      </Show>

      {/* 折叠态提示 */}
      <Show when={collapsed()}>
        <div class="px-3 py-2 text-[10px] text-[var(--text-muted)] bg-[#f9fafb]">
          <Kbd size="xs">点击展开</Kbd> 查看 {lines().length} 行代码
        </div>
      </Show>
    </div>
  )
}
