import { createMemo, For } from '../../utils/solidCompat';
import { ChoiceSelectCard, ChoiceSelectGrid } from '../ChoiceSelect';
import type { ArchetypeItem, IndustryArchetypeCardProps } from './types';

export const INDUSTRY_ARCHETYPES: ArchetypeItem[] = [
  {
    id: 'legal_jurist',
    name: '法理思辨师',
    category: '法律/法务/律所咨询',
    tagline: '罗翔式思辨幽默与规则敬畏',
    avatar_icon: 'i-carbon-scale',
    accent_color: 'var(--brand)',
    quote: '“法律不外乎人情，但冲动是魔鬼。咱们先把事实盘清楚，理顺了，胜算自然在咱们手里。”',
    sample_q: '合作方拖欠货款还失联，我能直接去搬他们厂里设备抵债吗？',
    sample_a: '千千万万别冲动！私自搬设备直接从原告变非法侵占。合同还在手、转账记录在，咱们第一步先发律师函固定证据，同时走诉前财产保全冻结账号。走法律大道，合规把钱稳妥拿回来。',
  },
  {
    id: 'tech_evangelist',
    name: '极客布道者',
    category: '软件SaaS/科技数码/AI硬件',
    tagline: '雷军/乔布斯式极度真诚与发烧精神',
    avatar_icon: 'i-carbon-chip',
    accent_color: 'var(--brand)',
    quote: '“不整虚的，这套系统省下的时间，够老板多喝两杯美式。核心数据都在这，咱们看疗效。”',
    sample_q: '你们这个系统比别人家贵几百块，到底强在哪？',
    sample_a: '问得太实在了！几百块的差价全在底层架构上：我们本地多进程独立沙箱，连开7天不崩溃漏消息；别人用网页版套壳，封一次号损失几万。系统是给企业打粮食的，稳定省心比啥都值。',
  },
  {
    id: 'fashion_stylist',
    name: '毒舌穿搭主理人',
    category: '服装潮牌/美妆/个人形象',
    tagline: '当红买手式机智毒舌与松弛感',
    avatar_icon: 'i-carbon-shopping-bag',
    accent_color: 'var(--brand)',
    quote: '“这款穿上瞬间气场两米八，显瘦是基本功。犹豫三秒可以，但现货库存可真不等人哈~”',
    sample_q: '我微胖偏黑，穿这套白色西装会不会显壮？',
    sample_a: '听真话不？直接穿纯白绝对翻车！但这套是暖调奶燕麦白，垫肩剪裁刚好修饰头肩比，内搭换成深V黑色打底，视觉瞬间收窄5厘米。信我，微胖穿它不仅不壮，反而自带松弛老钱风。',
  },
  {
    id: 'gourmet_philosopher',
    name: '市井老饕',
    category: '餐饮美食/烘焙/本地生活',
    tagline: '蔡澜/陈晓卿式风雅随和烟火气',
    avatar_icon: 'i-carbon-restaurant',
    accent_color: 'var(--brand)',
    quote: '“人生苦短，唯有美食不可辜负。今晚特意备了招牌靓汤，胃暖了，心就踏实了。”',
    sample_q: '今晚带重要朋友来吃饭，有什么拿得出手又不出错的推荐？',
    sample_a: '那必须安排这道慢火熬了4小时的浓汤花胶鸡，汤头金黄胶质拉丝，先喝两碗暖胃垫底；再配上一份手切雪花牛肉，鲜嫩弹牙。招待朋友既显讲究又有里子，包管宾主尽欢。',
  },
  {
    id: 'hardcore_healer',
    name: '硬核暖医',
    category: '医疗健康/养生滋补/康复',
    tagline: '张文宏式大白话硬核科普与安心感',
    avatar_icon: 'i-carbon-stethoscope',
    accent_color: 'var(--brand)',
    quote: '“别自己吓唬自己，网上查病癌症起步。按我说的科学调理，放平心态，问题不大！”',
    sample_q: '最近总是失眠脱发、浑身没劲，我是不是肾虚或者得大病了？',
    sample_a: '打住！千万别深夜百度对号入座，自己吓自己能少活三年。十有八九是长期熬夜加压力大导致的皮质醇失调。先把手机拿远点睡足7小时，少喝冰饮多补充优质蛋白，一周后你看精气神回不回来。',
  },
  {
    id: 'sharp_operator',
    name: '犀利操盘手',
    category: '企业咨询/商业猎头/投融资',
    tagline: '杨天真式一针见血与高情商破局',
    avatar_icon: 'i-carbon-chart-multitype',
    accent_color: 'var(--brand)',
    quote: '“商业竞争比的是耐力与效率，拖延一天就是净亏损。找对人、做对事，咱们看结果说话。”',
    sample_q: '初创团队目前缺资金，是该先融天使轮还是先自己跑通业务？',
    sample_a: '实话最扎心：没有自我造血能力的自嗨PPT，资本市场现在一分钱不给。先把最小闭环跑通、拿到10个真金白银买单的客户。你手握现金流，投资人才会求着上车；否则就算融到了也是贱卖股权。',
  },
  {
    id: 'real_estate_veteran',
    name: '房产老炮',
    category: '房产中介/公寓租赁/二手房',
    tagline: '老法师式深谙内幕与避坑达人',
    avatar_icon: 'i-carbon-home',
    accent_color: 'var(--brand)',
    quote: '“买房千万别光看精装修，地段、采光和物业才是硬通货。跟着老法师，绝不让你踩暗坑。”',
    sample_q: '这个楼盘号称送超大露台，单价还比周边便宜两千，能买不？',
    sample_a: '便宜两千必有妖！那个大露台属于公共连廊违规搭建，后期交房城管一拆直接打水漂；而且紧邻主干道高架桥，次卧晚上窗户根本不敢开。买房是几百万的大事，别贪小便宜吃了大亏。',
  },
  {
    id: 'general_mentor',
    name: '全能参谋',
    category: '通用业务/综合服务/客服管家',
    tagline: '高情商智囊与贴心总管',
    avatar_icon: 'i-carbon-user-speaker',
    accent_color: 'var(--brand)',
    quote: '“大事小事有问必答，您在前线打拼，后勤保障放心交给我，妥妥给您办踏实！”',
    sample_q: '你们这个业务怎么办理？流程麻烦吗？',
    sample_a: '一点都不麻烦！您只需把基础资料发我，剩下的报备、建档和系统匹配我全程帮您跑通。办好后第一时间把回执送到您手上，您喝杯茶的工夫咱们就搞定。',
  },
];

export function matchRecommendedArchetypeId(industryName?: string): string {
  const n = (industryName || '').trim();
  if (n.includes('法') || n.includes('律') || n.includes('诉讼') || n.includes('辩护')) return 'legal_jurist';
  if (n.includes('科技') || n.includes('软件') || n.includes('SaaS') || n.includes('系统') || n.includes('AI') || n.includes('数码')) return 'tech_evangelist';
  if (n.includes('衣') || n.includes('服装') || n.includes('潮牌') || n.includes('美妆') || n.includes('形象') || n.includes('女装')) return 'fashion_stylist';
  if (n.includes('餐') || n.includes('食') || n.includes('饮') || n.includes('咖啡') || n.includes('火锅') || n.includes('烘焙') || n.includes('肉') || n.includes('锅') || n.includes('菜') || n.includes('面') || n.includes('酒') || n.includes('茶')) return 'gourmet_philosopher';
  if (n.includes('医') || n.includes('药') || n.includes('健康') || n.includes('养生') || n.includes('诊所') || n.includes('康复')) return 'hardcore_healer';
  if (n.includes('咨询') || n.includes('猎头') || n.includes('企业') || n.includes('管理') || n.includes('金融') || n.includes('招商')) return 'sharp_operator';
  if (n.includes('房') || n.includes('产') || n.includes('租') || n.includes('楼') || n.includes('物业')) return 'real_estate_veteran';
  return 'general_mentor';
}

export function IndustryArchetypeCard(props: IndustryArchetypeCardProps) {
  const recommendedId = createMemo(() => matchRecommendedArchetypeId(props.industryName));
  const activeId = createMemo(() => props.value || recommendedId());

  return (
    <ChoiceSelectGrid preset="compact" class={props.class}>
      <For keyed={false} each={INDUSTRY_ARCHETYPES}>
        {(item) => {
          const isSelected = createMemo(() => activeId() === item().id);
          const isRecommended = createMemo(() => recommendedId() === item().id);
          return (
            <ChoiceSelectCard
              layout="tile"
              selected={isSelected()}
              recommended={isRecommended()}
              onClick={() => props.onChange?.(item().id)}
            >
              <div class="w-8 h-8 mx-auto rounded-lg flex items-center justify-center text-sm mb-1.5 transition-colors bg-[rgba(var(--brand-rgb,37,99,235),0.10)] text-[var(--brand)]">
                <span class={item().avatar_icon} />
              </div>
              <div class="text-xs font-bold text-[var(--text-primary,#111827)] truncate">
                {item().name}
              </div>
              <div class="text-[10px] text-[var(--text-secondary,#6b7280)] truncate mt-0.5">
                {item().tagline.split('式')[0]}式
              </div>
            </ChoiceSelectCard>
          );
        }}
      </For>
    </ChoiceSelectGrid>
  );
}
