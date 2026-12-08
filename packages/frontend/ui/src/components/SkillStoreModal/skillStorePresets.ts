import type { SkillItem } from './types';

export const BUILTIN_SKILLS: SkillItem[] = [
  {
    id: 'loan_calculator',
    name: '房贷月供与税费智能速算',
    description: '智能解析客户贷款金额、年限、公积金比例并快速给出参考月供与契税清单',
    version: '1.0.0',
    triggers: ['房贷', '月供', '首付', '公积金', '税费'],
    instruction: '1. 引导客户告知总价、首套/二套、贷款年限及公积金情况；\n2. 快速估算等额本息参考月供，提示契税首套首批标准；\n3. 主动询问是否需要为其预约合作银行信贷经理绿色通道。',
    sample_q: '总价200万首付三成贷30年，商贷利率3.15%，每个月大概还多少？',
    sample_a: '帮您粗算了下：首付60万，商业贷款140万分30年，按3.15%利率等额本息，月供约 6,018 元；契税首套首批约 1.5%~2%（约2~3万）。',
    is_builtin: true, enabled: true,
  },
  {
    id: 'labor_dispute',
    name: '劳动仲裁赔偿与合规证据清单',
    description: '为劳务纠纷与辞退员工提供 N/2N 经济补偿金计算指引与举证要点',
    version: '1.0.0',
    triggers: ['赔偿', '辞退', '开除', '仲裁', 'N+1', '未签合同'],
    instruction: '1. 区分违法解除（2N赔偿金）与合法裁员/协商解除（N或N+1）；\n2. 列出核心证据清单：劳动合同、工资流水、考勤记录、解除通知书/聊天录音；\n3. 提醒仲裁时效为1年，劝导冷静搜集证据，避免肢体冲突。',
    sample_q: '工作满3年公司突然口头让我明天别来了，没有任何补偿，我该怎么维权？',
    sample_a: '口头辞退属于违法解除，依法可主张 2N 赔偿金（满3年可主张6个月）。先保持正常打卡并录音取证；打印流水出具通知书。',
    is_builtin: true, enabled: true,
  },
  {
    id: 'ecom_sizing',
    name: '服装尺码智能推荐与版型匹配',
    description: '根据客户身高、体重、骨架及喜好松紧度，给出精准尺码建议',
    version: '1.0.0',
    triggers: ['多大码', '穿什么码', '尺码', '偏大', '偏小', '身高', '体重'],
    instruction: '1. 询问客户身高/体重以及穿衣偏好；\n2. 告知该款版型是正码还是落肩微阔版；\n3. 给出精准尺码建议并附赠退换无忧运费险保证。',
    sample_q: '身高172体重125斤，想要穿出微宽松韩系效果，买L还是XL？',
    sample_a: '这款是立体落肩剪裁，建议闭眼入 L 码！衣长和胸围刚好能盖住半个臀部，穿出松弛感；XL 码衣长会略微压身高。',
    is_builtin: true, enabled: true,
  },
];

export function parseSkillMarkdownText(content: string): SkillItem | null {
  const trimmed = content.trim();
  if (!trimmed.startsWith('---')) return null;
  const endIdx = trimmed.indexOf('---', 3);
  if (endIdx === -1) return null;
  const yaml = trimmed.slice(3, endIdx).trim();
  const body = trimmed.slice(endIdx + 3).trim();

  let name = '', description = '', version = '1.0.0', id = '', author = '';
  const triggers: string[] = [];
  let inTriggers = false;

  for (const raw of yaml.split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    if (inTriggers && line.startsWith('-')) {
      const t = line.replace(/^-+\s*/, '').trim().replace(/^["']|["']$/g, '');
      if (t) triggers.push(t);
      continue;
    }
    const idx = line.indexOf(':');
    if (idx === -1) continue;
    const k = line.slice(0, idx).trim().toLowerCase();
    const v = line.slice(idx + 1).trim().replace(/^["']|["']$/g, '');
    if (k === 'triggers') {
      inTriggers = true;
      if (v) v.split(/[,，;]/).forEach((p) => p.trim() && triggers.push(p.trim()));
    } else {
      inTriggers = false;
      if (k === 'name') name = v;
      else if (k === 'id') id = v;
      else if (k === 'description') description = v;
      else if (k === 'version') version = v;
      else if (k === 'author') author = v;
    }
  }

  if (!name) return null;
  return {
    id: id || `custom_${Date.now()}`,
    name,
    description: description || name,
    version,
    author: author || undefined,
    triggers,
    instruction: body,
    is_builtin: false,
    enabled: true,
  };
}
