export interface SkillItem {
  id: string;
  name: string;
  description: string;
  version?: string;
  author?: string;
  triggers: string[];
  instruction: string;
  sample_q?: string;
  sample_a?: string;
  is_builtin?: boolean;
  enabled: boolean;
}

export interface SkillStoreModalProps {
  isOpen: boolean;
  onClose: () => void;
  skills?: SkillItem[];
  enabledSkillIds?: string[];
  onSkillsChange?: (skills: SkillItem[]) => void;
  onSkillToggle?: (skillId: string, enabled: boolean) => void;
  onSkillImport?: (skill: SkillItem) => void;
  industryName?: string;
}
