import type { GameRuleDefinition } from './types';

export const DDZ_RULE: GameRuleDefinition = {
  "id": "ddz",
  "name": "斗地主",
  "subName": "经典三人 / 癞子玩法",
  "icon": "01_大厅与公共UI/大厅游戏入口与按键/lobby-game-ddz.png",
  "banner": "07_斗地主/bg-doudizhu.png",
  "tag": "国民棋牌",
  "desc": "最正宗的斗地主规则！叫地主、抢地主、明牌、加倍、春天、反春。两位农民协同作战对抗地主，炸弹翻倍爽快淋漓！",
  "modes": [
    {
      "name": "三人经典叫分",
      "desc": "3 位玩家轮流叫 1分/2分/3分，叫最高分者成为地主获得 3 张底牌。"
    },
    {
      "name": "抢地主加倍",
      "desc": "叫地主后可依次抢地主，每抢一次底池倍数翻倍，争夺底牌！"
    },
    {
      "name": "癞子斗地主",
      "desc": "随机翻出一张牌作为百搭癞子，可替代除双王外的任意单牌。"
    }
  ],
  "createOptions": [
    {
      "label": "局数选择",
      "values": [
        "8 局 (消耗 2 房卡)",
        "16 局 (消耗 3 房卡)",
        "24 局 (消耗 4 房卡)"
      ]
    },
    {
      "label": "封顶倍数",
      "values": [
        "16 倍封顶",
        "32 倍封顶",
        "64 倍封顶",
        "不设封顶"
      ]
    },
    {
      "label": "加倍玩法",
      "values": [
        "允许农民加倍 / 超级加倍"
      ]
    }
  ],
  "handRanks": [
    {
      "name": "火箭 (双王/天炸)",
      "example": "大王 + 小王",
      "rate": "翻倍 (x2)"
    },
    {
      "name": "炸弹",
      "example": "四张点数相同的牌",
      "rate": "翻倍 (x2)"
    },
    {
      "name": "常规牌型",
      "example": "单张、对子、三带一、三带二、单顺、双顺 (连对)、飞机带翅膀、四带二",
      "rate": "常规出牌"
    },
    {
      "name": "春天",
      "example": "地主出完手牌，两位农民一张牌都未出",
      "rate": "翻倍 (x2)"
    },
    {
      "name": "反春",
      "example": "农民出完牌，地主只出过第一手牌便再未出牌",
      "rate": "翻倍 (x2)"
    }
  ],
  "audioSamples": [
    {
      "title": "叫地主 (男声)",
      "path": "02_音效与语音/ddz/s2_Card_Single_Big Joker.mp3"
    },
    {
      "title": "点牌音效",
      "path": "02_音效与语音/ddz/s_Card_Click.mp3"
    }
  ]
};
