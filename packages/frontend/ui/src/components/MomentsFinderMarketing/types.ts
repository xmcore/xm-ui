/**
 * MomentsFinderMarketing/types.ts
 * 视频号自动化精细运营与营销矩阵前端共享类型定义
 * 遵循 docs/guides/page-modular.md 单文件 ≤ 300 行规范。
 */

export interface FinderActionRecord {
  id?: number;
  friend_wxid: string;
  friend_nickname: string;
  finder_object_id: string;
  finder_object_nonce_id: string;
  finder_oid_b64: string;
  finder_username: string;
  finder_nickname: string;
  finder_avatar: string;
  video_desc: string;
  video_cover_url: string;
  action_type: 'like' | 'comment' | 'favorite' | 'share' | string;
  comment_text: string;
  status: 'success' | 'failed' | 'skipped' | string;
  error_msg: string;
  duration_watched: number;
  created_at: number;
}

export interface FinderMarketingConfig {
  daily_limit: number;
  weight_like: number;
  weight_comment: number;
  weight_favorite: number;
  min_delay_secs: number;
  max_delay_secs: number;
  min_watch_secs: number;
  max_watch_secs: number;
  ai_comment_prompts: string[];
  is_enabled: boolean;
  updated_at: number;
}

export interface FinderSummaryMetrics {
  total_actions: number;
  today_actions: number;
  unique_creators: number;
  like_count: number;
  comment_count: number;
  favorite_count: number;
  success_rate: number;
}

export interface ActionDecision {
  should_execute: boolean;
  action_type: 'like' | 'comment' | 'favorite' | 'none' | string;
  comment_text: string;
  wait_delay_secs: number;
  watch_duration_secs: number;
  reason: string;
}
