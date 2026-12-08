import type { GameRuleDefinition } from './types';

export const XZDD_RULE: GameRuleDefinition = {
  "id": "xzdd",
  "name": "血战到底 (麻将)",
  "subName": "四川麻将 / 缺门刮风下雨",
  "icon": "01_大厅与公共UI/大厅游戏入口与按键/lobby-game-xzdd.png",
  "banner": "06_麻将/bg-majiang.png",
  "tag": "川麻精髓",
  "desc": "去字牌仅留条、筒、万共 108 张。必须定缺一门才能胡！一家胡牌不算完，其余三家继续血战，直到最后一人或摸完所有牌！",
  "modes": [
    {
      "name": "血战到底",
      "desc": "一家胡牌后退出游戏，剩下三家继续打，直到三人胡牌或牌摸完流局。"
    },
    {
      "name": "血流成河",
      "desc": "胡牌后不退出，摸牌仍可继续胡，胡牌次数上不封顶！"
    }
  ],
  "createOptions": [
    {
      "label": "点杠花",
      "values": [
        "点炮 (谁点杠谁付点杠花)",
        "自摸 (点杠转自摸三家付)"
      ]
    },
    {
      "label": "自摸规则",
      "values": [
        "自摸加底 (每家多加 1 底分)",
        "自摸加番 (自摸番数翻倍)"
      ]
    },
    {
      "label": "特色玩法",
      "values": [
        "换三张 (开局互换 3 张手牌)",
        "呼叫转移 (转根)",
        "天地胡",
        "门清中张",
        "幺九将对"
      ]
    },
    {
      "label": "封顶番数",
      "values": [
        "3 番封顶 (8倍)",
        "4 番封顶 (16倍)",
        "5 番封顶 (32倍)"
      ]
    }
  ],
  "handRanks": [
    {
      "name": "平胡 (素胡)",
      "example": "普通四坎/碰 + 一对将",
      "rate": "1 番"
    },
    {
      "name": "对对胡 (大对子)",
      "example": "全部由碰牌/坎牌组成",
      "rate": "2 番"
    },
    {
      "name": "清一色",
      "example": "全部由同一花色的牌组成",
      "rate": "4 番"
    },
    {
      "name": "带幺九",
      "example": "每坎牌或将牌中都包含 1 或 9",
      "rate": "4 番"
    },
    {
      "name": "暗七对",
      "example": "手牌由 7 个对子组成",
      "rate": "4 番"
    },
    {
      "name": "清对",
      "example": "清一色 + 对对胡",
      "rate": "8 番"
    },
    {
      "name": "龙七对",
      "example": "七对中有一组 4 张相同的牌 (四炸暗杠)",
      "rate": "16 番"
    },
    {
      "name": "清龙七对",
      "example": "清一色 + 龙七对",
      "rate": "32 番 (至尊封顶)"
    },
    {
      "name": "刮风下雨 (杠牌)",
      "example": "明杠 (下雨) 收点杠者 1 刮风分；暗杠收三家各 2 刮风分",
      "rate": "即时计分"
    }
  ],
  "audioSamples": [
    {
      "title": "自摸 (男声)",
      "path": "02_音效与语音/majiang/man/zimo.mp3"
    },
    {
      "title": "自摸 (女声)",
      "path": "02_音效与语音/majiang/woman/29.mp3"
    }
  ]
};
