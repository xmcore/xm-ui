import type { GameRuleDefinition } from './types';

export const SSS_RULE: GameRuleDefinition = {
  "id": "sss",
  "name": "十三水",
  "subName": "福州十三水 / 罗源十三水",
  "icon": "01_大厅与公共UI/大厅游戏入口与按键/lobby-game-fzsss.png",
  "banner": "03_十三水/Bg_bg_yxzm_sss.jpg",
  "tag": "热门王牌",
  "desc": "福建经典十三水玩法，支持 2-8 人同台竞技，包含经典通比模式、鬼牌模式与马牌加倍。三道比牌，智力摆牌，更有 12 大特殊役免摆牌通杀！",
  "modes": [
    {
      "name": "经典通比模式",
      "desc": "所有玩家各自摆出头道 (3张)、中道 (5张)、尾道 (5张)，玩家两两之间进行三道比牌，胜负水数相互结算。"
    },
    {
      "name": "鬼牌模式 (百搭)",
      "desc": "加入大小王作为百搭鬼牌，鬼牌可替代任意点数和花色，组合出更大牌型如五同、四套三条等超强牌型。"
    },
    {
      "name": "马牌模式 (加倍)",
      "desc": "开局翻出一张指定马牌（如黑桃A或红心5），持有马牌的玩家获胜时，算分享受 2 倍或更高加成。"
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
    },
    {
      "label": "支付方式",
      "values": [
        "房主支付 (房主一人承担全部房卡)",
        "AA 支付 (每位玩家均摊房卡)",
        "大赢家支付 (最终总得分最高者支付)"
      ]
    },
    {
      "label": "人数与开局",
      "values": [
        "2 人开局",
        "3-5 人开局",
        "6-8 人人满即开"
      ]
    },
    {
      "label": "高级防作弊",
      "values": [
        "同 IP 禁止进入",
        "GPS 距离限制 (500米内不可同桌)",
        "仅好友可加入"
      ]
    }
  ],
  "handRanks": [
    {
      "name": "乌龙 (散牌)",
      "example": "无任何对子或顺子的单牌",
      "rate": "1 水 (基础)"
    },
    {
      "name": "对子 (One Pair)",
      "example": "2 张相同点数的牌 + 3 张散牌",
      "rate": "1 水"
    },
    {
      "name": "两对 (Two Pairs)",
      "example": "两个不同的对子 + 1 张单牌",
      "rate": "1 水"
    },
    {
      "name": "三条 (Three of a Kind)",
      "example": "3 张相同点数的牌",
      "rate": "尾道 1 水 / 中道 2 水 / 头道冲三 +3 水"
    },
    {
      "name": "顺子 (Straight)",
      "example": "5 张点数连续的牌",
      "rate": "1 水"
    },
    {
      "name": "同花 (Flush)",
      "example": "5 张相同花色但点数不连续的牌",
      "rate": "1 水"
    },
    {
      "name": "葫芦 (Full House)",
      "example": "3 张相同 + 1 对",
      "rate": "尾道 1 水 / 中道葫芦 +2 水"
    },
    {
      "name": "铁支 / 炸弹 (Four of a Kind)",
      "example": "4 张相同点数的牌 + 1 张单牌",
      "rate": "中道 +4 水 / 尾道 +4 水"
    },
    {
      "name": "同花顺 (Straight Flush)",
      "example": "5 张相同花色且连续的牌",
      "rate": "中道 +5 水 / 尾道 +5 水"
    },
    {
      "name": "五同 (Five of a Kind)",
      "example": "5 张完全相同的牌 (鬼牌模式专属)",
      "rate": "尾道 +6 水 / 中道 +8 水"
    }
  ],
  "specialHands": [
    {
      "name": "至尊清龙",
      "cards": "同花色 A、K、Q、J、10、9、8、7、6、5、4、3、2",
      "reward": "+108 水",
      "audio": "02_音效与语音/sss/1/qinglong.mp3"
    },
    {
      "name": "一条龙",
      "cards": "不同花色连续的 A 到 2 共 13 张",
      "reward": "+36 水",
      "audio": "02_音效与语音/sss/1/yitiaolong.mp3"
    },
    {
      "name": "十二皇族",
      "cards": "13 张牌全部为 J、Q、K、A",
      "reward": "+24 水",
      "audio": "02_音效与语音/sss/Special sound.mp3"
    },
    {
      "name": "三同花顺",
      "cards": "头道、中道、尾道三道全为同花顺",
      "reward": "+20 水",
      "audio": "02_音效与语音/sss/1/santonghuashun.mp3"
    },
    {
      "name": "三分天下",
      "cards": "手牌包含 3 个铁支 (炸弹)",
      "reward": "+20 水",
      "audio": "02_音效与语音/sss/1/sanfentianxia.mp3"
    },
    {
      "name": "全大",
      "cards": "13 张手牌全部在 8 到 A 之间",
      "reward": "+10 水",
      "audio": "02_音效与语音/sss/1/quanda.mp3"
    },
    {
      "name": "全小",
      "cards": "13 张手牌全部在 2 到 8 之间",
      "reward": "+10 水",
      "audio": "02_音效与语音/sss/1/quanxiao.mp3"
    },
    {
      "name": "凑一色",
      "cards": "13 张牌全为全红 (红桃+方块) 或全黑 (黑桃+梅花)",
      "reward": "+10 水",
      "audio": "02_音效与语音/sss/Special sound.mp3"
    },
    {
      "name": "四套三条",
      "cards": "手牌包含 4 组三条 + 1 张单牌",
      "reward": "+6 水",
      "audio": "02_音效与语音/sss/1/sitaosantiao.mp3"
    },
    {
      "name": "五对三条",
      "cards": "手牌包含 5 个对子 + 1 组三条",
      "reward": "+5 水",
      "audio": "02_音效与语音/sss/Special sound.mp3"
    },
    {
      "name": "六对半",
      "cards": "手牌包含 6 个对子 + 1 张单牌",
      "reward": "+4 水",
      "audio": "02_音效与语音/sss/1/liuduiban.mp3"
    },
    {
      "name": "三同花",
      "cards": "头道、中道、尾道三道全部为同花牌型",
      "reward": "+3 水",
      "audio": "02_音效与语音/sss/1/santonghua.mp3"
    },
    {
      "name": "三顺子",
      "cards": "头道、中道、尾道三道全部为顺子牌型",
      "reward": "+3 水",
      "audio": "02_音效与语音/sss/1/sanshunzi.mp3"
    }
  ],
  "extraBonuses": [
    {
      "name": "冲三",
      "rule": "头道摆出三条牌型，额外获得 +3 水奖励。"
    },
    {
      "name": "中墩葫芦",
      "rule": "中道摆出葫芦牌型，额外获得 +2 水奖励。"
    },
    {
      "name": "打枪 (单挑通吃)",
      "rule": "与某玩家比牌时，头中尾三道全部战胜对方，视为打枪，对该玩家的水数输赢翻 1 倍 (+100%)！"
    },
    {
      "name": "全垒打 (全场通关)",
      "rule": "某位玩家战胜全桌所有其他玩家的所有道数，触发全垒打通关特效，全桌总得分再翻 1 倍 (+100%)！"
    },
    {
      "name": "相公 (倒水)",
      "rule": "头道大于中道，或中道大于尾道，视为倒水相公，判全负并赔付场上所有玩家各 3 道水！"
    }
  ],
  "audioSamples": [
    {
      "title": "一条龙 (男声)",
      "path": "02_音效与语音/sss/1/yitiaolong.mp3"
    },
    {
      "title": "三同花 (男声)",
      "path": "02_音效与语音/sss/1/santonghua.mp3"
    },
    {
      "title": "三顺子 (男声)",
      "path": "02_音效与语音/sss/1/sanshunzi.mp3"
    },
    {
      "title": "六对半 (男声)",
      "path": "02_音效与语音/sss/1/liuduiban.mp3"
    },
    {
      "title": "全大 (男声)",
      "path": "02_音效与语音/sss/1/quanda.mp3"
    },
    {
      "title": "全小 (男声)",
      "path": "02_音效与语音/sss/1/quanxiao.mp3"
    },
    {
      "title": "清龙 (男声)",
      "path": "02_音效与语音/sss/1/qinglong.mp3"
    },
    {
      "title": "三分天下 (男声)",
      "path": "02_音效与语音/sss/1/sanfentianxia.mp3"
    },
    {
      "title": "打枪",
      "path": "02_音效与语音/sss/daqiang.mp3"
    },
    {
      "title": "全垒打",
      "path": "02_音效与语音/sss/quanleida.mp3"
    },
    {
      "title": "开始比牌",
      "path": "02_音效与语音/sss/1/start_bipai.mp3"
    },
    {
      "title": "十三水背景音乐",
      "path": "02_音效与语音/sss/bgm.mp3"
    }
  ]
};
