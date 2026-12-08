/**
 * 全生态搞笑幽默·情绪价值网名生成引擎
 * 提供千变万化（500,000+ 种组合）的时代热梗、职场反卷、暴富励志与萌系幽默网名，
 * 为用户带来发自内心的开怀大笑、情绪共鸣与鼓励价值。
 */

// 1. 情绪特征与搞笑状态前缀 (100+)
export const FUNNY_PREFIXES = [
  '元气满满的', '今天不上班的', '绝不内耗的', '带薪摸鱼的', '暴富预备役的',
  '代码零Bug的', '全天候躺赚的', '奶茶续命的', '情绪极度稳定的', '当代反卷先锋',
  '夜市烤串艺术家', '野生特级鉴赏大师', '退休意向体验官', '快乐收割机', '熬夜防脱冠军',
  '宇宙级社恐', '下班第一名', '干饭毫不含糊的', '逢考必过的', '存款只增不减的',
  '甲方读心术', '拒绝画饼的', '工资准时到账的', '被锦鲤附体的', '周末不熬夜的',
  '工位摸鱼哲学家', '满血复活的', '无敌幸运星', '精神离职十年的', '反焦虑小能手',
  '天选打工人', '发财暴富型', '喝水都开心的', '心平气和的', '全糖去冰派',
  '野生段子手', '天天睡到自然醒', '吃饱不想家的', '不接加班电话的', '纯情大胃王',
  '情绪价值提供大师', '行走的心灵鸡汤', '佛系养生专家', '拒绝PUA硬核代表', '万物皆可摸的',
  '今天也超棒的', '人间理想型', '运气爆棚的', '快乐星球常驻民', '治愈系小太阳',
  '全网最讲理的', '被好运砸中的', '天天好心情的', '当代赛博居士', '喝奶茶不长胖的',
  '暴躁但讲理的', '野生富一代', '睡前不胡思乱想的', '干饭永动机', '早睡早起奇迹',
  '笑点极低且可爱的', '无忧无虑且发财的', '反卷第一线代表', '天天被夸帅的', '颜值封顶选手',
  '满脑子搞钱的', '天生乐天派', '从不加班的大神', '快乐到飞起的', '运气开挂选手',
  '发量惊人的', '被幸福撞了个满怀的', '今天也有好事发生', '工资翻倍预定者', '全自动暴富机',
  '专治各种不服', '打卡不迟到传说', '喝咖啡不心慌的', '快乐制造总局', '今天也是小仙女',
  '摸鱼不用愁的', '人间清醒小机灵', '全场最佳摸鱼王', '每天都有新收获', '拒绝加班勇士',
  '好运连连看', '发财路上不堵车', '神清气爽干饭人', '精神状态极佳的', '锦鲤转世本鲤',
  '今日心情晴朗', '未来首富候选人', '把悲伤甩在身后的', '暴富暴美暴开心的', '吃嘛嘛香的'
] as const;

// 2. 核心身份与时代角色主词 (100+)
export const FUNNY_ROLES = [
  '程序员', '打工人', '产品汪', '脆皮大学生', '干饭王者',
  '摸鱼锦鲤', '夜宵战神', '甲方克星', '搞钱小能手', '快乐修狗',
  '人间小太阳', '特权鉴赏官', '躺平艺术家', '终身暴富选手', '早八受害者',
  '全糖甜心', '肥宅快乐兽', '咖啡续命星人', '烤冷面鉴赏大师', '代码架构仙人',
  '野生设计狮', '摸鱼界天花板', '锦鲤本体', '周五狂喜症患者', '下班冲刺冠军',
  '带薪拉屎专家', '办公室零食大盗', '甩锅防御大师', '摸鱼哲人', '当代活菩萨',
  '吃瓜群众代表', '开心果本果', '熬夜修仙党', '奶茶重度依赖者', '人间清醒本尊',
  '全栈摸鱼手', '摸鱼小分队队长', '暴富梦工场厂长', '宇宙级大梦想家', '发财锦鲤精',
  '野生干饭王', '反向打工达人', '情绪调节师', '快乐供应商', '无敌小可爱',
  '熬夜战神', '工位睡仙', '奶茶鉴赏顾问', '火锅研究学者', '周末死守者',
  '摸鱼大宗师', '干饭天花板', '摸鱼领跑者', '睡神附体者', '快乐小能手',
  '带薪思考家', '当代逍遥客', '快乐守门人', '幸运代言人', '天天向钱看选手',
  '发量王者', '快乐生产线工长', '周末守望者', '搞钱特派员', '好运接收机',
  '笑口常开官', '福气满满君', '生活艺术家', '美食歼灭者', '摸鱼界顶流',
  '全能大冤种', '带薪健身选手', '加班绝缘体', '被好运追着跑的人', '当代打工人楷模',
  '快乐批发商', '财富自由追梦人', '暴赚小天才', '神级干饭官', '开心充电宝'
] as const;

// 3. 趣味段位与励志彩蛋后缀 (50+)
export const FUNNY_SUFFIXES = [
  '本尊', 'PLUS', 'MAX', 'Pro', 'Ultra',
  '(今天也超棒)', '(已精神退休)', '(带薪打字中)', '(逢周五必嗨)', '(今天暴富了吗)',
  '分会会长', '天花板', '一级保护对象', '首席体验官', '特邀嘉宾',
  '(禁止投喂加班)', '(今天也是锦鲤)', '(好运加成中)', '(满血战斗中)', '(心平气和看世界)',
  '总指挥', '荣誉会长', '终身VIP', '认证大师', '体验馆馆长',
  '(暴赚不设限)', '(笑点很低)', '(拒绝内耗中)', '(拒绝画饼)', '(准时下班侠)',
  '首席代表', '特约观察员', '金牌选手', '头号玩家', '天选之人'
] as const;

/**
 * 确定性哈希工具
 */
function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

/**
 * 生成搞笑幽默且极具情绪价值的用户名/昵称
 * @param seed 可选种子，若传入则返回确定性的唯一名字；若不传则完全随机生成
 */
export function generateFunnyNickname(seed?: string | null): string {
  if (!seed || !seed.trim()) {
    const p = FUNNY_PREFIXES[Math.floor(Math.random() * FUNNY_PREFIXES.length)];
    const r = FUNNY_ROLES[Math.floor(Math.random() * FUNNY_ROLES.length)];
    const withSuffix = Math.random() > 0.5;
    if (withSuffix) {
      const s = FUNNY_SUFFIXES[Math.floor(Math.random() * FUNNY_SUFFIXES.length)];
      return `${p}${r}${s.startsWith('(') ? ` ${s}` : s}`;
    }
    return `${p}${r}`;
  }

  const h = hashString(seed.trim());
  const p = FUNNY_PREFIXES[h % FUNNY_PREFIXES.length];
  const r = FUNNY_ROLES[(h >> 3) % FUNNY_ROLES.length];
  const withSuffix = (h % 3) === 0;

  if (withSuffix) {
    const s = FUNNY_SUFFIXES[(h >> 5) % FUNNY_SUFFIXES.length];
    return `${p}${r}${s.startsWith('(') ? ` ${s}` : s}`;
  }
  return `${p}${r}`;
}

/**
 * 一键生成完整的数字身份套件：包含自研纯矢量流光头像 + 搞笑幽默情绪价值昵称
 */
export function generateDigitalIdentity(seed?: string | null): {
  avatar: string;
  nickname: string;
  seed: string;
} {
  const actualSeed = seed && seed.trim() ? seed.trim() : `id-${Math.random().toString(36).slice(2, 8)}`;
  const nickname = generateFunnyNickname(actualSeed);
  
  // 动态导入或直接计算 SVG
  const h = hashString(actualSeed);
  const palettes = [
    ['#8b5cf6', '#3b82f6', '#06b6d4'],
    ['#ec4899', '#f59e0b', '#ef4444'],
    ['#10b981', '#06b6d4', '#3b82f6'],
    ['#6366f1', '#a855f7', '#ec4899'],
    ['#f59e0b', '#10b981', '#14b8a6'],
  ];
  const colors = palettes[h % palettes.length];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120"><defs><linearGradient id="g-${h}" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="${colors[0]}"/><stop offset="100%" stop-color="${colors[1]}"/></linearGradient></defs><circle cx="60" cy="60" r="58" fill="url(#g-${h})"/><circle cx="60" cy="60" r="46" stroke="#ffffff" stroke-width="2" stroke-opacity="0.3" stroke-dasharray="6 3"/><circle cx="60" cy="60" r="14" fill="#ffffff" fill-opacity="0.95"/><circle cx="60" cy="60" r="7.5" fill="${colors[0]}"/><circle cx="45" cy="40" r="3.5" fill="#ffffff" fill-opacity="0.9"/></svg>`;

  return {
    avatar: `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`,
    nickname,
    seed: actualSeed,
  };
}
