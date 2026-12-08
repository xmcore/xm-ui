import type { GameRuleDefinition } from './types';

export const EBG_RULE: GameRuleDefinition = {
  "id": "ebg",
  "name": "二八杠 (推筒子)",
  "subName": "经典轮庄 / 抢庄推筒",
  "icon": "01_大厅与公共UI/大厅游戏入口与按键/lobby-game-ebg.png",
  "banner": "05_二八杠/Bg_EBGCardType.png",
  "tag": "民俗经典",
  "desc": "使用麻将牌中的筒子 (一筒至九筒各 4 张) 与白板 (4 张) 共 40 张牌。庄闲对决，简单直接，节奏极快！",
  "modes": [
    {
      "name": "轮庄推筒",
      "desc": "顺时针轮流坐庄，闲家下注，庄家闲家两张牌比大小。"
    },
    {
      "name": "自由抢庄",
      "desc": "每局开局所有玩家抢庄，倍数高者当庄。"
    },
    {
      "name": "通比模式",
      "desc": "无庄家，全场所有人比点数大小分胜负。"
    }
  ],
  "createOptions": [
    {
      "label": "局数选择",
      "values": [
        "8 局 (消耗 2 房卡)",
        "12 局 (消耗 2 房卡)",
        "16 局 (消耗 3 房卡)",
        "24 局 (消耗 4 房卡)"
      ]
    },
    {
      "label": "底分设置",
      "values": [
        "1 分",
        "2 分",
        "3 分",
        "4 分",
        "5 分"
      ]
    }
  ],
  "handRanks": [
    {
      "name": "白皮对 (天牌)",
      "example": "两张白板",
      "rate": "全场最大 (双倍赔付)"
    },
    {
      "name": "二八杠 (次大)",
      "example": "一张二筒 + 一张八筒",
      "rate": "全场第二 (双倍赔付)"
    },
    {
      "name": "对子 (豹子)",
      "example": "九筒对 > 八筒对 > ... > 一筒对",
      "rate": "高于所有点数牌"
    },
    {
      "name": "点数牌",
      "example": "两张牌面相加取个位数 (白板算半点或零点)。9点半/9点 > 8点 ... > 0点 (鳖十)",
      "rate": "按点数大小决胜"
    }
  ],
  "audioSamples": [
    {
      "title": "骰子摇晃",
      "path": "02_音效与语音/touzi.mp3"
    }
  ]
};
