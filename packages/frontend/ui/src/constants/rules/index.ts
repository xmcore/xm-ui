import type { GameRuleDefinition } from './types';
import { SSS_RULE } from './sssRule';
import { NN_RULE } from './nnRule';
import { ZJH_RULE } from './zjhRule';
import { EBG_RULE } from './ebgRule';
import { SG_RULE } from './sgRule';
import { DDZ_RULE } from './ddzRule';
import { XZDD_RULE } from './xzddRule';
import { MORE_RULE } from './moreRule';

export * from './types';
export { SSS_RULE, NN_RULE, ZJH_RULE, EBG_RULE, SG_RULE, DDZ_RULE, XZDD_RULE, MORE_RULE };

/**
 * 玖天乐游 8 大官方经典棋牌规则总表 (1:1 官方完整定义)
 */
export const OFFICIAL_GAME_RULES: GameRuleDefinition[] = [
  SSS_RULE,
  NN_RULE,
  ZJH_RULE,
  EBG_RULE,
  SG_RULE,
  DDZ_RULE,
  XZDD_RULE,
  MORE_RULE,
];
