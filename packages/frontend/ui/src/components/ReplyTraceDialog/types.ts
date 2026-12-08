export interface ReplyTraceCitation {
  entry_id?: number;
  score?: number;
  rank?: number;
  kind?: string;
  industry_id?: string;
  question?: string;
  answer_excerpt?: string;
}

export interface ReplyTraceCandidate {
  entry_id?: number;
  score?: number;
  rank?: number;
  industry_id?: string;
  question?: string;
  answer_excerpt?: string;
}

export interface ReplyTraceInjectedDoc {
  source_id?: string;
  name?: string;
  kind?: string;
  paragraph_index?: number;
  snippet?: string;
  matched_terms?: string[];
}

export interface ReplyTraceWebSource {
  title?: string;
  url: string;
  snippet?: string;
  domain?: string;
}

export interface ReplyTrace {
  trace_id: string;
  session_wxid?: string;
  session_name?: string;
  session_avatar?: string;
  reply_msg_id?: number;
  inbound_sender?: string;
  inbound_text?: string;
  reply_text?: string;
  citations?: ReplyTraceCitation[];
  candidates?: ReplyTraceCandidate[];
  injected_docs?: ReplyTraceInjectedDoc[];
  web_sources?: ReplyTraceWebSource[];
  status?: string;
  error_detail?: string;
  created_at?: number;
}

export interface TraceLocatePayload {
  kind: 'citation' | 'candidate' | 'doc' | 'web';
  index: number;
  entryId?: number;
  doc?: ReplyTraceInjectedDoc;
  webSource?: ReplyTraceWebSource;
}

export interface ReplyTraceDialogProps {
  open: boolean;
  onClose: () => void;
  loading?: boolean;
  error?: string;
  trace: ReplyTrace | null;
  sessionAvatar?: string;
  usageCounts?: Record<number, number>;
  retrying?: boolean;
  onRetry?: () => void;
  settling?: boolean;
  settled?: boolean;
  onSettle?: () => void;
  onLocate?: (payload: TraceLocatePayload) => void;
  fullScreen?: boolean;
}
