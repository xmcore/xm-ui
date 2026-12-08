export interface ArchetypeItem {
  id: string;
  name: string;
  category: string;
  tagline: string;
  avatar_icon: string;
  accent_color: string;
  quote: string;
  sample_q: string;
  sample_a: string;
}

export interface IndustryArchetypeCardProps {
  value?: string;
  industryName?: string;
  onChange?: (archetypeId: string) => void;
  disabled?: boolean;
  class?: string;
}
