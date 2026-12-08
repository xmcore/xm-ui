export type SoundType = 'default' | 'crystal' | 'whistle' | 'bell' | 'none';

export interface MessageItem {
  id: string;
  title: string;
  body: string;
  category: string;
  is_read: boolean;
  created_at: string;
  action_url?: string;
}
