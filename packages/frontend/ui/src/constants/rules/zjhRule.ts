import type { GameRuleDefinition } from './types';

export const ZJH_RULE: GameRuleDefinition = {
  "id": "zjh",
  "name": "拼三张 (扎金花)",
  "subName": "5 人经典 / 9 人热血场",
  "icon": "01_大厅与公共UI/大厅游戏入口与按键/lobby-game-zjh.png",
  "banner": "09_扑克牌与牌型素材/Pokers_other.png",
  "tag": "心理博弈",
  "desc": "最刺激的心理战扑克游戏！暗注、明注、加注、闷牌、双倍比牌，狭路相逢勇者胜，更有 235 逆袭克制豹子 AAA！",
  "modes": [
    {
      "name": "5 人经典房",
      "desc": "经典 5 人桌，节奏明快，闷牌比牌兼具策略。"
    },
    {
      "name": "9 人大桌房",
      "desc": "9 人大底池，大牌碰撞频繁，高倍收割更刺激！"
    }
  ],
  "createOptions": [
    {
      "label": "封顶轮数",
      "values": [
        "10 轮封顶",
        "15 轮封顶",
        "20 轮封顶"
      ]
    },
    {
      "label": "必闷轮数",
      "values": [
        "不闷牌",
        "必闷 1 轮",
        "必闷 2 轮",
        "必闷 3 轮"
      ]
    },
    {
      "label": "比牌规则",
      "values": [
        "双倍比牌 (比牌需消耗 2 倍当前跟注分)",
        "超时自动弃牌"
      ]
    }
  ],
  "handRanks": [
    {
      "name": "单张 (高牌)",
      "example": "三张无法组成任何花色和点数组合的杂牌，比最大单张点数 (A 最大，2 最小)",
      "rate": "基础"
    },
    {
      "name": "对子",
      "example": "两张点数相同的牌 + 一张单牌",
      "rate": "高过单张"
    },
    {
      "name": "顺子",
      "example": "花色不同的三张连续点数牌 (如 7-8-9，最大 QKA，最小 A23)",
      "rate": "高过对子"
    },
    {
      "name": "金花 (同花)",
      "example": "三张花色相同但不连续的牌",
      "rate": "高过顺子"
    },
    {
      "name": "顺金 (同花顺)",
      "example": "三张相同花色且连续点数的牌 (如黑桃 8-9-10)",
      "rate": "仅次于豹子"
    },
    {
      "name": "豹子",
      "example": "三张完全相同点数的牌 (如 AAA、KKK)",
      "rate": "常规最大牌型"
    },
    {
      "name": "特殊牌型 (235)",
      "example": "不同花色的 2、3、5，遇豹子时大于豹子，遇其他牌型视为最小散牌！",
      "rate": "逆袭克星"
    }
  ],
  "audioSamples": [
    {
      "title": "发牌音效",
      "path": "02_音效与语音/fapai.mp3"
    },
    {
      "title": "下注/跟注",
      "path": "02_音效与语音/chip.mp3"
    }
  ]
};
