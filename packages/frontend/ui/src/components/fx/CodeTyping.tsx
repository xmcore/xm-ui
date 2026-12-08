/**
 * CodeTyping — 极客IDE自动码字与分布式算法编写看板
 * 遵循 docs/standards/ 规范，单文件严格 ≤ 300 行，零斜杠透明度
 */
import { createSignal, onSettled, For } from 'solid-js'
import { Scrollbar } from '../Scrollbar'

export interface CodeTypingProps {
  text?: string
}

const SAMPLE_CODE = [
  '// distributed/raft_consensus.rs — High-Throughput Replicated State Machine',
  'use std::sync::Arc;',
  'use tokio::sync::{mpsc, RwLock};',
  'use xm_core::security::{Fingerprint, TokenEngine};',
  '',
  'pub struct RaftNode {',
  '    node_id: u64,',
  '    current_term: Arc<RwLock<u64>>,',
  '    voted_for: Option<u64>,',
  '    log_entries: Vec<LogEntry>,',
  '    commit_index: usize,',
  '}',
  '',
  'impl RaftNode {',
  '    pub async fn append_entries(&mut self, term: u64, leader_id: u64) -> Result<bool, RaftError> {',
  '        let mut current = self.current_term.write().await;',
  '        if term < *current {',
  '            return Ok(false);',
  '        }',
  '        *current = term;',
  '        self.heartbeat_reset();',
  '        tokio::spawn(async move {',
  '            metrics::gauge!("raft.commit.latency", 0.12);',
  '        });',
  '        Ok(true)',
  '    }',
  '',
  '    pub async fn elect_leader(&mut self) -> Result<(), RaftError> {',
  '        let voters = self.broadcast_request_vote().await?;',
  '        if voters > CLUSTER_QUORUM {',
  '            self.transition_to_leader();',
  '        }',
  '        Ok(())',
  '    }',
  '}',
]

export function CodeTyping(props: CodeTypingProps) {
  let scrollContainer: HTMLDivElement | undefined
  const [displayedLines, setDisplayedLines] = createSignal<string[]>([])
  const [currentLineIndex, setCurrentLineIndex] = createSignal(0)
  const [currentCharIndex, setCurrentCharIndex] = createSignal(0)

  onSettled(() => {
    // 自动打字计时器
    const typingTimer = setInterval(() => {
      const lineIdx = currentLineIndex()
      const charIdx = currentCharIndex()

      if (lineIdx >= SAMPLE_CODE.length) {
        // 全部写完后重新从第 5 行循环
        setCurrentLineIndex(4)
        setCurrentCharIndex(0)
        return
      }

      const fullLine = SAMPLE_CODE[lineIdx]
      if (charIdx < fullLine.length) {
        const nextChars = Math.min(3, fullLine.length - charIdx)
        const typed = fullLine.slice(0, charIdx + nextChars)
        setCurrentCharIndex(charIdx + nextChars)

        setDisplayedLines((prev) => {
          const next = [...prev]
          next[lineIdx] = typed
          return next
        })
      } else {
        // 当前行已敲完，进入下一行
        setCurrentLineIndex(lineIdx + 1)
        setCurrentCharIndex(0)
      }

      // 自动滚屏触底
      if (scrollContainer) {
        scrollContainer.scrollTop = scrollContainer.scrollHeight
      }
    }, 45)

    return () => clearInterval(typingTimer);
  })

  // 极简代码语法高亮
  const highlightCode = (line: string) => {
    if (!line) return ''
    if (line.trim().startsWith('//')) {
      return `<span class="text-neutral-500 italic">${line}</span>`
    }
    return line
      .replace(
        /\b(pub|async|fn|struct|impl|mut|let|use|match|if|return)\b/g,
        '<span class="text-purple-400 font-semibold">$1</span>'
      )
      .replace(/\b(Result|Option|Arc|RwLock|Vec|LogEntry|RaftNode|RaftError|bool|u64|usize)\b/g, '<span class="text-amber-300">$1</span>')
      .replace(/(".*?")/g, '<span class="text-emerald-400">$1</span>')
      .replace(/\b(self|term|leader_id|node_id)\b/g, '<span class="text-sky-300">$1</span>')
  }

  const workspaceText = () => props.text?.trim() || 'WORKSPACE: xm-core / distributed-consensus'

  return (
    <div class="relative w-full h-full bg-[#1e1e24] text-neutral-200 select-none overflow-hidden flex flex-col font-mono">
      {/* 顶部编辑器标签页栏 */}
      <div class="h-10 bg-[#18181c] border-b border-[rgba(255,255,255,0.06)] flex items-center justify-between px-4">
        <div class="flex items-center gap-2">
          {/* macOS 风格红黄绿小圆点 */}
          <div class="flex items-center gap-1.5 mr-3">
            <span class="w-3 h-3 rounded-full bg-[#ff5f56]" />
            <span class="w-3 h-3 rounded-full bg-[#ffbd2e]" />
            <span class="w-3 h-3 rounded-full bg-[#27c93f]" />
          </div>

          {/* 活动标签 */}
          <div class="flex items-center gap-2 px-3 py-1 bg-[#1e1e24] rounded-t border-t-2 border-sky-400 text-xs text-neutral-200">
            <span class="text-orange-400">RS</span>
            <span>raft_consensus.rs</span>
            <span class="w-1.5 h-1.5 rounded-full bg-neutral-400 ml-1" />
          </div>

          <div class="hidden sm:flex items-center gap-2 px-3 py-1 text-xs text-neutral-500">
            <span class="text-blue-400">TS</span>
            <span>cluster_engine.ts</span>
          </div>
        </div>

        <div class="text-[11px] text-neutral-400 flex items-center gap-2">
          <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span class="hidden md:inline">{workspaceText()}</span>
        </div>
      </div>

      {/* 主代码工作区：复用生态 Scrollbar 零件，内部写代码区域零滚动条，外部统一承载生态微型滑块 */}
      <Scrollbar
        viewportRef={(el) => { scrollContainer = el }}
        class="flex-1 min-h-0 w-full"
        overflowX="auto"
        overflowY="auto"
      >
        <div class="flex min-w-full p-4 text-xs sm:text-sm leading-relaxed">
          {/* 左侧行号栏 */}
          <div class="w-10 select-none text-neutral-600 text-right pr-3 font-mono flex flex-col shrink-0">
            <For keyed={false} each={SAMPLE_CODE}>
              {(_, idx) => (
                <span class={idx === currentLineIndex() ? 'text-neutral-400' : ''}>
                  {idx + 1}
                </span>
              )}
            </For>
          </div>

          {/* 右侧代码展示区（内部彻底切除局部滚动条，自然流式排版） */}
          <div class="flex-1 font-mono pl-2">
            <For keyed={false} each={SAMPLE_CODE}>
              {(_, idx) => (
                <div class="min-h-[1.5em] whitespace-pre">
                  <span innerHTML={highlightCode(displayedLines()[idx] || '')} />
                  {idx === currentLineIndex() && (
                    <span class="inline-block w-2 h-4 bg-sky-400 ml-0.5 animate-pulse align-middle" />
                  )}
                </div>
              )}
            </For>
          </div>
        </div>
      </Scrollbar>

      {/* 底部 VS Code 风格状态栏 */}
      <div class="h-6 bg-[#007acc] text-white flex items-center justify-between px-4 text-[11px] font-sans">
        <div class="flex items-center gap-4">
          <span class="flex items-center gap-1 font-mono">
            <span>⎇</span> main*
          </span>
          <span class="hidden sm:inline">0 errors, 0 warnings</span>
        </div>
        <div class="flex items-center gap-4 font-mono text-[10px]">
          <span>Ln {currentLineIndex() + 1}, Col {currentCharIndex()}</span>
          <span>Spaces: 4</span>
          <span>UTF-8</span>
          <span class="hidden sm:inline">Rust 1.78</span>
        </div>
      </div>
    </div>
  )
}
