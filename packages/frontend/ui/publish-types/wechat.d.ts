/**
 * wechat.d.ts —— @xmcore/ui 微信会话与回复溯源组件声明（由 index.d.ts 拆分而来）
 */

import type { JSX } from 'solid-js'

export type WechatChatMessageType = 'text' | 'image' | 'file' | 'voice' | 'video' | 'call' | 'money' | 'system'

export interface WechatCitationSummary {
  entryId?: number
  score?: number
  rank?: number
  question?: string
  answerExcerpt?: string
  kind?: string
}

export interface WechatChatMessageItem {
  id?: string | number
  content: string
  senderName?: string
  senderAvatar?: string
  avatar?: string
  isSelf?: boolean
  time?: string
  timestamp?: string | number
  capturedAt?: number
  sessionWxid?: string
  accountId?: string
  isRevoked?: boolean
  type?: WechatChatMessageType
  status?: string
  detail?: string
  traceId?: string
  citations?: WechatCitationSummary[]
  citationTotal?: number
  citationMatched?: boolean
  retrying?: boolean
  onOpenTrace?: () => void
  onRetry?: () => void
  [key: string]: any
}

export interface WechatChatMessageListProps {
  messages: WechatChatMessageItem[] | (() => WechatChatMessageItem[])
  loading?: boolean | (() => boolean)
  hasMore?: boolean | (() => boolean)
  loadingMore?: boolean | (() => boolean)
  hasMoreLater?: boolean | (() => boolean)
  loadingMoreLater?: boolean | (() => boolean)
  onLoadMore?: () => void
  onLoadMoreLater?: () => void
  sessionId?: string | number
  targetId?: string | number
  showHistoryHint?: boolean
  onOpenTrace?: (message: WechatChatMessageItem) => void
  onRetry?: (message: WechatChatMessageItem) => void
  [key: string]: any
}

export interface WechatSessionItem {
  wxid?: string
  name?: string
  avatar?: string
  [key: string]: any
}

export declare const WechatSessionList: (props: {
  sessions: WechatSessionItem[] | (() => WechatSessionItem[])
  activeSession?: string | null
  [key: string]: any
}) => JSX.Element

export interface ReplyTraceCitation {
  entry_id?: number
  score?: number
  rank?: number
  kind?: string
  industry_id?: string
  question?: string
  answer_excerpt?: string
}

export interface ReplyTraceCandidate {
  entry_id?: number
  score?: number
  rank?: number
  industry_id?: string
  question?: string
  answer_excerpt?: string
}

export interface ReplyTraceInjectedDoc {
  source_id?: string
  name?: string
  kind?: string
  paragraph_index?: number
  snippet?: string
  matched_terms?: string[]
}

export interface ReplyTrace {
  trace_id: string
  session_wxid?: string
  session_name?: string
  session_avatar?: string
  reply_msg_id?: number
  inbound_sender?: string
  inbound_text?: string
  reply_text?: string
  citations?: ReplyTraceCitation[]
  candidates?: ReplyTraceCandidate[]
  injected_docs?: ReplyTraceInjectedDoc[]
  status?: string
  error_detail?: string
  created_at?: number
}

export interface TraceLocatePayload {
  kind: 'citation' | 'candidate' | 'doc'
  index: number
  entryId?: number
}

export interface ReplyTraceDialogProps {
  open: boolean
  onClose: () => void
  loading?: boolean
  error?: string
  trace: ReplyTrace | null
  sessionAvatar?: string
  usageCounts?: Record<number, number>
  retrying?: boolean
  onRetry?: () => void
  settling?: boolean
  settled?: boolean
  onSettle?: () => void
  onLocate?: (payload: TraceLocatePayload) => void
  fullScreen?: boolean
}

export declare const ReplyTraceDialog: (props: ReplyTraceDialogProps) => JSX.Element
export declare const CitationBadge: (props: { count?: number; hasTrace?: boolean; matched?: boolean; onOpen?: () => void; class?: string }) => JSX.Element
export declare const SendStatusIndicator: (props: { status?: string; detail?: string; retrying?: boolean; onRetry?: () => void; class?: string }) => JSX.Element
export declare const WechatChatMessageList: (props: WechatChatMessageListProps) => JSX.Element
export declare const WechatVoiceBadge: (props: { content?: string; onResolveVoice?: () => Promise<string | null>; [key: string]: any }) => JSX.Element
