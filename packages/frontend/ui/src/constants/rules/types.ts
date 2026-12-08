export interface GameRuleMode {
  name: string;
  desc: string;
}

export interface GameCreateOption {
  label: string;
  values: string[];
}

export interface GameHandRank {
  name: string;
  example?: string;
  rate?: string;
}

export interface GameSpecialHand {
  name: string;
  cards: string;
  reward: string;
  audio?: string;
}

export interface GameExtraBonus {
  name: string;
  rule: string;
}

export interface GameAudioSample {
  title: string;
  path: string;
}

export interface GameRuleDefinition {
  id: string;
  name: string;
  subName?: string;
  icon: string;
  banner?: string;
  tag: string;
  desc: string;
  modes: GameRuleMode[];
  createOptions: GameCreateOption[];
  handRanks: GameHandRank[];
  specialHands?: GameSpecialHand[];
  extraBonuses?: GameExtraBonus[];
  audioSamples?: GameAudioSample[];
}
