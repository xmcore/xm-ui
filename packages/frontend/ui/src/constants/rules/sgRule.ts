import type { GameRuleDefinition } from './types';

export const SG_RULE: GameRuleDefinition = {
  "id": "sg",
  "name": "三公",
  "subName": "大吃小 / 自由抢庄",
  "icon": "01_大厅与公共UI/大厅游戏入口与按键/lobby-game-sg.png",
  "banner": "01_大厅与公共UI/大厅游戏入口与按键/lobby-game-sg.png",
  "tag": "快节奏",
  "desc": "52 张扑克（去大小王），每位玩家发 3 张牌。公牌（J、Q、K）各算 0 点，数字牌相加比点数，三张公牌即为至尊三公！",
  "modes": [
    {
      "name": "大吃小",
      "desc": "庄家与所有闲家比牌，庄闲通吃或全赔。"
    },
    {
      "name": "自由抢庄",
      "desc": "玩家竞抢庄家，庄家拥有多倍下注收益。"
    }
  ],
  "createOptions": [
    {
      "label": "局数选择",
      "values": [
        "10 局",
        "12 局",
        "16 局",
        "20 局"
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
      "name": "大三公",
      "example": "3 张相同的公牌 (KKK > QQQ > JJJ)",
      "rate": "最大牌型 (5 倍)"
    },
    {
      "name": "小三公",
      "example": "3 张相同的数字牌 (10 10 10 > ... > AAA)",
      "rate": "次大牌型 (4 倍)"
    },
    {
      "name": "混三公",
      "example": "任意 3 张 J、Q、K 混合 (如 JQK、JJQ 等)",
      "rate": "3 倍"
    },
    {
      "name": "点数牌 (9点 ~ 0点)",
      "example": "点数相加取个位。9点 (2倍) > 8点 (2倍) > 7点 (1倍) ... > 0点",
      "rate": "基础 1-2 倍"
    }
  ],
  "audioSamples": []
};
