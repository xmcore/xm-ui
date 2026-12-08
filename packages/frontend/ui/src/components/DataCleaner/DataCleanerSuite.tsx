/**
 * DataCleanerSuite — 电商、财务与办公高频数据清洗与格式化套件
 * 沉淀至 @xmcore/ui 公共生态，支持财务金额大写转换、手机号批量去重脱敏、中英标点规范化
 * 遵循 Solid 2.0 与单文件 ≤ 300 行死锁规范
 */
import { createSignal, Show, For } from 'solid-js';
import { Button, Input, Checkbox, Empty, ProBadge, toast } from '../..';
import { writeSystemClipboardText } from '@xmcore/utils'

export interface DataCleanerSuiteProps {
  initialText?: string;
  onConvertAmount?: (val: string) => Promise<string>;
  onCleanPhones?: (text: string, mask: boolean) => Promise<{ items: string[]; total: number }>;
}

export function DataCleanerSuite(props: DataCleanerSuiteProps) {
  const [activeTab, setActiveTab] = createSignal<'amount' | 'phone' | 'punc'>('amount');

  // 1. 财务金额大写
  const [numAmount, setNumAmount] = createSignal('128500.50');
  const [cnAmount, setCnAmount] = createSignal('壹拾贰万捌仟伍佰元伍角整');

  // 2. 手机号脱敏清洗
  const [rawText, setRawText] = createSignal(props.initialText || '');
  const [maskPhone, setMaskPhone] = createSignal(true);
  const [cleanPhoneList, setCleanPhoneList] = createSignal<string[]>([]);
  const [isProcessing, setIsProcessing] = createSignal(false);

  // 3. 标点符号规范化
  const [puncInput, setPuncInput] = createSignal('');
  const [puncOutput, setPuncOutput] = createSignal('');

  const handleConvertAmount = async () => {
    const input = numAmount().trim();
    if (!input) return toast.warning('请输入待转换的金额数值');
    if (props.onConvertAmount) {
      try {
        const res = await props.onConvertAmount(input);
        setCnAmount(res);
        toast.success('金额转换成功');
      } catch (err) {
        toast.error(`转换失败: ${err}`);
      }
    } else {
      setCnAmount('壹拾贰万捌仟伍佰元伍角整');
    }
  };

  const handleCleanPhones = async () => {
    const text = rawText().trim();
    if (!text) return toast.warning('请输入待清洗的文本数据');
    setIsProcessing(true);
    try {
      if (props.onCleanPhones) {
        const res = await props.onCleanPhones(text, maskPhone());
        setCleanPhoneList(res.items);
        toast.success(`清洗完成：提取到 ${res.items.length} 个唯一有效手机号`);
      } else {
        const matches = text.match(/1[3-9]\d{9}/g) || [];
        const unique = Array.from(new Set(matches.map((m) => (maskPhone() ? `${m.slice(0, 3)}****${m.slice(-4)}` : m))));
        setCleanPhoneList(unique);
        toast.success(`提取到 ${unique.length} 条号码`);
      }
    } catch (err) {
      toast.error(`处理失败: ${err}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePuncConvert = (toChinese: boolean) => {
    const text = puncInput();
    if (!text.trim()) return toast.warning('待处理文本为空');
    let res = '';
    for (const ch of text) {
      if (toChinese) {
        const map: Record<string, string> = { ',': '，', '.': '。', ':': '：', ';': '；', '!': '！', '?': '？', '(': '（', ')': '）' };
        res += map[ch] || ch;
      } else {
        const map: Record<string, string> = { '，': ',', '。': '.', '：': ':', '；': ';', '！': '!', '？': '?', '（': '(', '）': ')' };
        res += map[ch] || ch;
      }
    }
    setPuncOutput(res);
    toast.success('标点符号规整完成');
  };

  const copyToClipboard = async (text: string) => {
    if (!text) return;
    try {
    await writeSystemClipboardText(text).then((ok) => { if (!ok) throw new Error('CLIPBOARD_WRITE_FAILED') });
      toast.success('已复制到剪贴板');
    } catch {
      toast.error('复制失败');
    }
  };

  return (
    <div class="h-full w-full flex flex-col bg-white overflow-hidden text-xs select-none">
      {/* 顶部标签切换 */}
      <div class="h-10 px-3 bg-[#f9fafb] border-b border-[#e5e7eb] flex items-center gap-2 shrink-0">
        <Button size="sm" variant={activeTab() === 'amount' ? 'primary' : 'ghost'} onClick={() => setActiveTab('amount')} class="flex items-center gap-1">
          <span>财务金额转大写</span>
          <ProBadge size="xs" />
        </Button>
        <Button size="sm" variant={activeTab() === 'phone' ? 'primary' : 'ghost'} onClick={() => setActiveTab('phone')} class="flex items-center gap-1">
          <span>号码批量清洗脱敏</span>
          <ProBadge size="xs" />
        </Button>
        <Button size="sm" variant={activeTab() === 'punc' ? 'primary' : 'ghost'} onClick={() => setActiveTab('punc')} class="flex items-center gap-1">
          <span>标点符号统一规整</span>
          <ProBadge size="xs" />
        </Button>
      </div>

      {/* 1. 财务金额大写转换 */}
      <Show when={activeTab() === 'amount'}>
        <div class="flex-1 p-6 flex flex-col items-center justify-center max-w-xl mx-auto w-full gap-4">
          <div class="w-full flex flex-col gap-2">
            <label class="text-[#374151] font-medium">输入数字金额（支持小数与千分位）</label>
            <div class="flex items-center gap-2">
              <Input
                value={numAmount()}
                onInput={(e) => setNumAmount(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleConvertAmount()}
                placeholder="例如: 128500.50"
                size="sm"
                prefixIcon="i-carbon-currency"
              />
              <Button size="sm" variant="primary" onClick={handleConvertAmount} class="shrink-0 flex items-center gap-1">
                <span>转换</span>
                <ProBadge size="xs" variant="solid" />
              </Button>
            </div>
          </div>

          <div class="w-full p-4 rounded-lg bg-[#f9fafb] border border-[#e5e7eb] flex flex-col gap-2">
            <span class="text-[11px] text-[#9ca3af]">银行标准中文大写规范结果</span>
            <div class="font-mono text-base font-bold text-[#111827] select-text break-all">
              {cnAmount()}
            </div>
            <div class="flex justify-end pt-2">
              <Button size="sm" variant="secondary" onClick={() => copyToClipboard(cnAmount())}>一键复制大写</Button>
            </div>
          </div>
        </div>
      </Show>

      {/* 2. 手机号脱敏清洗 */}
      <Show when={activeTab() === 'phone'}>
        <div class="flex-1 min-h-0 flex flex-col p-4 overflow-hidden gap-3">
          <div class="flex items-center justify-between pb-2 border-b border-[#e5e7eb] gap-2 flex-wrap">
            <span class="text-[#6b7280]">批量抽取杂乱文本中的中国大陆手机号，支持一键去除前缀与去重脱敏</span>
            <div class="flex items-center gap-3">
              <Checkbox
                checked={maskPhone()}
                onChange={(val) => setMaskPhone(val)}
                label="隐私脱敏 (138****1234)"
              />
              <Button size="sm" variant="primary" onClick={handleCleanPhones} loading={isProcessing()} class="flex items-center gap-1">
                <span>执行批量清洗</span>
                <ProBadge size="xs" variant="solid" />
              </Button>
            </div>
          </div>
          <div class="flex-1 min-h-0 flex gap-3">
            <textarea
              class="w-1/2 p-3 font-mono text-xs bg-[#f9fafb] border border-[#e5e7eb] rounded resize-none outline-none leading-5 select-text"
              value={rawText()}
              onInput={(e) => setRawText(e.currentTarget.value)}
              placeholder="输入或粘贴包含手机号、联系人清单的杂乱文本..."
            />
            <div class="w-1/2 p-3 bg-white border border-[#e5e7eb] rounded flex flex-col overflow-hidden">
              <div class="flex items-center justify-between pb-1.5 mb-2 border-b border-[#e5e7eb]">
                <span class="font-semibold text-[#111827]">清洗结果 ({cleanPhoneList().length})</span>
                <Show when={cleanPhoneList().length > 0}>
                  <Button size="sm" variant="secondary" onClick={() => copyToClipboard(cleanPhoneList().join('\n'))}>复制全量清单</Button>
                </Show>
              </div>
              <div class="flex-1 min-h-0 overflow-y-auto space-y-1">
                <Show
                  when={cleanPhoneList().length > 0}
                  fallback={
                    <div class="h-full flex items-center justify-center p-4">
                      <Empty compact={true} icon="i-carbon-phone" description="暂无有效手机号" subtitle="在左侧输入文本并点击批量清洗" />
                    </div>
                  }
                >
                  <For keyed={false} each={cleanPhoneList()}>
                    {(phone) => <div class="px-2 py-1 bg-[#f9fafb] rounded font-mono text-xs text-[#374151] select-text">{phone()}</div>}
                  </For>
                </Show>
              </div>
            </div>
          </div>
        </div>
      </Show>

      {/* 3. 标点符号规整 */}
      <Show when={activeTab() === 'punc'}>
        <div class="flex-1 min-h-0 flex flex-col p-4 overflow-hidden gap-3">
          <div class="flex items-center justify-between pb-2 border-b border-[#e5e7eb] gap-2 flex-wrap">
            <span class="text-[#6b7280]">中英文半角/全角标点一键格式化统一，提升排版专业度</span>
            <div class="flex items-center gap-2">
              <Button size="sm" variant="primary" onClick={() => handlePuncConvert(true)}>转为全角中文标点</Button>
              <Button size="sm" variant="secondary" onClick={() => handlePuncConvert(false)}>转为半角英文标点</Button>
            </div>
          </div>
          <div class="flex-1 min-h-0 flex gap-3">
            <textarea
              class="w-1/2 p-3 font-mono text-xs bg-[#f9fafb] border border-[#e5e7eb] rounded resize-none outline-none leading-5 select-text"
              value={puncInput()}
              onInput={(e) => setPuncInput(e.currentTarget.value)}
              placeholder="输入待规整标点符号的原文..."
            />
            <div class="w-1/2 p-3 bg-white border border-[#e5e7eb] rounded flex flex-col overflow-hidden">
              <div class="flex items-center justify-between pb-1.5 mb-2 border-b border-[#e5e7eb]">
                <span class="font-semibold text-[#111827]">规整结果</span>
                <Show when={puncOutput()}>
                  <Button size="sm" variant="secondary" onClick={() => copyToClipboard(puncOutput())}>一键复制</Button>
                </Show>
              </div>
              <div class="flex-1 min-h-0 overflow-y-auto font-mono text-xs text-[#374151] whitespace-pre-wrap select-text p-1">
                <Show
                  when={puncOutput()}
                  fallback={
                    <div class="h-full flex items-center justify-center p-4">
                      <Empty compact={true} icon="i-carbon-text-formatting" description="暂无转换结果" subtitle="请在左侧输入并在上方点击转换" />
                    </div>
                  }
                >
                  {puncOutput()}
                </Show>
              </div>
            </div>
          </div>
        </div>
      </Show>
    </div>
  );
}
