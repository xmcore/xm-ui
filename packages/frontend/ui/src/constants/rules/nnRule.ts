import type { GameRuleDefinition } from './types';

export const NN_RULE: GameRuleDefinition = {
  "id": "nn",
  "name": "拼十 (牛牛)",
  "subName": "9 人牛牛 / 12 人超大场",
  "icon": "01_大厅与公共UI/大厅游戏入口与按键/lobby-game-nn2.png",
  "banner": "04_拼十牛牛/bg-niuniu.png",
  "tag": "火爆对决",
  "desc": "经典明牌抢庄与自由抢庄牛牛，每位玩家发 5 张牌，任意 3 张点数和为 10 的倍数即成牛，再看剩余 2 张点数决胜负！",
  "modes": [
    {
      "name": "明牌抢庄",
      "desc": "发牌前先发 4 张明牌，玩家根据手牌强度抢庄（不抢/1倍/2倍/3倍/4倍），倍数最高者当庄，再发第 5 张暗牌决胜。"
    },
    {
      "name": "自由抢庄",
      "desc": "所有玩家在暗牌状态下自由选择抢庄倍数，公平竞技。"
    },
    {
      "name": "牛牛上庄",
      "desc": "第一局随机定庄，之后每局拿到“牛牛”及以上大牌型的玩家成为下一局的庄家。"
    },
    {
      "name": "轮庄模式",
      "desc": "按逆时针顺序所有玩家轮流坐庄，房卡消耗与规则均衡。"
    },
    {
      "name": "通比牛牛",
      "desc": "无庄家，全场所有玩家相互比牌，牌面最大的前几名收分。"
    }
  ],
  "createOptions": [
    {
      "label": "局数选择",
      "values": [
        "10 局 (消耗 2 房卡)",
        "12 局 (消耗 2 房卡)",
        "16 局 (消耗 3 房卡)",
        "20 局 (消耗 3 房卡)",
        "24 局 (消耗 4 房卡)"
      ]
    },
    {
      "label": "抢庄倍数",
      "values": [
        "不抢",
        "1 倍",
        "2 倍",
        "3 倍",
        "4 倍"
      ]
    },
    {
      "label": "闲家推注",
      "values": [
        "无推注",
        "5 倍推注",
        "10 倍推注",
        "20 倍封顶"
      ]
    },
    {
      "label": "底分设置",
      "values": [
        "1 分",
        "2 分",
        "5 分",
        "10 分"
      ]
    }
  ],
  "handRanks": [
    {
      "name": "无牛 (没牛)",
      "example": "任意 3 张牌的点数之和都无法凑成 10 的整数倍",
      "rate": "1 倍"
    },
    {
      "name": "牛一 ~ 牛六",
      "example": "3 张凑 10，余下 2 张点数相加个位为 1 到 6",
      "rate": "1 倍"
    },
    {
      "name": "牛七 ~ 牛八",
      "example": "3 张凑 10，余下 2 张点数相加个位为 7 或 8",
      "rate": "2 倍"
    },
    {
      "name": "牛九",
      "example": "3 张凑 10，余下 2 张点数相加个位为 9",
      "rate": "3 倍"
    },
    {
      "name": "牛牛",
      "example": "3 张凑 10，余下 2 张点数相加也为 10 的整数倍",
      "rate": "4 倍"
    },
    {
      "name": "顺子牛",
      "example": "5 张牌点数连续 (如 4,5,6,7,8)",
      "rate": "4 倍"
    },
    {
      "name": "同花牛",
      "example": "5 张牌同花色 (非顺子)",
      "rate": "4 倍"
    },
    {
      "name": "葫芦牛",
      "example": "3 张相同 + 1 对",
      "rate": "5 倍"
    },
    {
      "name": "五花牛 (金牛)",
      "example": "5 张牌全部由 J、Q、K 组成",
      "rate": "5 倍"
    },
    {
      "name": "炸弹牛 (四炸)",
      "example": "5 张牌中有 4 张相同点数",
      "rate": "6 倍"
    },
    {
      "name": "五小牛",
      "example": "5 张牌的点数均小于 5，且点数总和不大于 10",
      "rate": "8 倍 (封顶王牌)"
    }
  ],
  "audioSamples": [
    {
      "title": "牛牛",
      "path": "02_音效与语音/niuniu/s_1niu10.mp3"
    },
    {
      "title": "牛九",
      "path": "02_音效与语音/niuniu/s_1niu9.mp3"
    },
    {
      "title": "牛七",
      "path": "02_音效与语音/niuniu/s_1niu7.mp3"
    },
    {
      "title": "没牛",
      "path": "02_音效与语音/niuniu/s_1niu0.mp3"
    },
    {
      "title": "五花牛 (女声)",
      "path": "02_音效与语音/niuniu/female/nn_17.mp3"
    },
    {
      "title": "炸弹牛 (女声)",
      "path": "02_音效与语音/niuniu/female/nn_18.mp3"
    },
    {
      "title": "五小牛 (女声)",
      "path": "02_音效与语音/niuniu/female/nn_19.mp3"
    }
  ]
};
