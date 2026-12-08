export interface CommentItemData {
  id: string
  site_id: string
  target_id: string
  parent_id?: string | null
  user_id: string
  user_name: string
  user_avatar?: string | null
  content: string
  rating?: number | null
  status: string
  likes_count: number
  has_liked?: boolean
  created_at: string
  updated_at: string
  replies?: CommentItemData[]
}

export interface RatingStatsData {
  average_rating: number
  total_reviews: number
  star_counts: {
    star_1: number
    star_2: number
    star_3: number
    star_4: number
    star_5: number
  }
}

export interface EndorsementTag {
  key: string
  label: string
  icon?: string
}

export interface CommentSectionProps {
  productName?: string
  siteKey?: string
  targetId: string
  targetTitle?: string
  title?: string
  /** 是否隐藏标题栏（当作为 Dialog/Drawer 的内容时，可将标题提升至弹窗头部） */
  hideTitle?: boolean
  allowRating?: boolean
  allowReplies?: boolean
  class?: string
  pageSize?: number
  onCommentSubmitted?: () => void
  /** 亮点标签候选库，不传则回退通用软件默认兜底标签 */
  endorsementTags?: EndorsementTag[]
  /** 点赞卡片标题，如「为该作品点赞」 */
  endorsementTitle?: string
  /** 亮点提问标题，如「你觉得这个作品最打动你的是什么？」 */
  endorsementQuestion?: string
}

export interface TargetLikeSummaryData {
  total_likes: number
  has_liked: boolean
  user_features: string[]
  top_features: { label: string; count: number; ratio: number }[]
  feature_counts?: Record<string, number>
  verified_likes: number
  verified_ratio: number
}
