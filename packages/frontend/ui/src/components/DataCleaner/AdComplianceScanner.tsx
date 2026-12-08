/**
 * AdComplianceScanner — 新广告法极限违禁词筛查与词频建议看板
 * 沉淀至 @xmcore/ui 公共生态，支持毫秒级排查违禁词、平替词建议与高频热词统计
 * 遵循 Solid 2.0 与单文件 ≤ 300 行死锁规范
 */
import { createSignal, Show, For } from 'solid-js';
import { Button, Empty, Tag, ProBadge, toast } from '../..';
import { writeSystemClipboardText } from '@xmcore/utils'

export interface ComplianceHitItem {
  word: string;
  level: string;
  category: string;
  suggestion: string;
  count: number;
}

export interface WordFrequencyItem {
  word: string;
  frequency: number;
}

export interface AdComplianceReportData {
  total_chars: usize;
  total_hits: number;
  high_risk_count: number;
  medium_risk_count: number;
  hits: ComplianceHitItem[];
  top_words: WordFrequencyItem[];
  sanitized_preview: string;
}

type usize = number;

export interface AdComplianceScannerProps {
  onScan?: (text: string) => Promise<AdComplianceReportData>;
}

export function AdComplianceScanner(props: AdComplianceScannerProps) {
  const [inputText, setInputText] = createSignal('');
  const [report, setReport] = createSignal<AdComplianceReportData | null>(null);
  const [isProcessing, setIsProcessing] = createSignal(false);
  const [activeTab, setActiveTab] = createSignal<'hits' | 'preview' | 'words'>('hits');

  const handleFillDemo = () => {
    const demo = `本款智能手表系全网销量第一的顶级旗舰！采用国家级专利芯片，性能全网最低价，独家首发，绝无仅有！
购买即享永久保修与免费换新，保证100%零风险包过审核，是市场上绝佳的唯一王牌选择！`;
    setInputText(demo);
  };

  const handleScan = async () => {
    const text = inputText().trim();
    if (!text) return toast.warning('请输入待排查的营销或文案文本');
    setIsProcessing(true);
    try {
      if (props.onScan) {
        const res = await props.onScan(text);
        setReport(res);
        toast.success(`筛查完成: 检测到 ${res.total_hits} 处潜在违规词`);
      } else {
        setReport({
          total_chars: text.length,
          total_hits: 2,
          high_risk_count: 1,
          medium_risk_count: 1,
          hits: [
            { word: '第一', level: 'high', category: '极限词', suggestion: '业界前列', count: 1 },
            { word: '独家', level: 'medium', category: '排他宣传', suggestion: '专属特色', count: 1 },
          ],
          top_words: [{ word: '全网', frequency: 2 }],
          sanitized_preview: text.replace('第一', '【合规建议: 业界前列】'),
        });
      }
    } catch (err) {
      toast.error(`排查失败: ${err}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const copySanitized = async () => {
    if (!report()?.sanitized_preview) return toast.warning('暂无合规修改预览');
    await writeSystemClipboardText(report()!.sanitized_preview).then((ok) => { if (!ok) throw new Error('CLIPBOARD_WRITE_FAILED') });
    toast.success('已复制合规平替建议文案');
  };

  return (
    <div class="h-full w-full flex flex-col bg-white overflow-hidden text-xs select-none p-3 gap-3">
      {/* 顶部控制栏 */}
      <div class="flex items-center justify-between pb-2 border-b border-[#e5e7eb] flex-wrap gap-2 shrink-0">
        <div>
          <span class="font-semibold text-sm text-[#111827]">新广告法违禁词筛查与合规文案优化</span>
          <span class="text-[11px] text-[#6b7280] ml-2">智能嗅探极限词、夸大绝对化用语，给出平替改写建议防罚单</span>
        </div>
        <div class="flex items-center gap-2">
          <Button size="sm" variant="ghost" onClick={handleFillDemo}>填入示例文案</Button>
          <Show when={inputText()}>
            <Button size="sm" variant="ghost" onClick={() => { setInputText(''); setReport(null); }}>清空</Button>
          </Show>
          <Button size="sm" variant="primary" onClick={handleScan} loading={isProcessing()} class="flex items-center gap-1">
            <span class="i-carbon-security text-xs" />
            <span>开始合规排查</span>
            <ProBadge size="xs" variant="solid" />
          </Button>
        </div>
      </div>

      {/* 主体两栏 */}
      <div class="flex-1 min-h-0 flex gap-3">
        <div class="w-2/5 flex flex-col gap-2">
          <label class="text-[#374151] font-medium">输入商品文案、广告推文或公众号草稿</label>
          <textarea
            class="flex-1 p-3 font-mono text-xs bg-[#f9fafb] border border-[#e5e7eb] rounded resize-none outline-none leading-5 select-text"
            value={inputText()}
            onInput={(e) => setInputText(e.currentTarget.value)}
            placeholder="粘贴待审查文案..."
          />
        </div>

        <div class="w-3/5 bg-white border border-[#e5e7eb] rounded flex flex-col overflow-hidden">
          {/* 指标卡片 */}
          <div class="p-2.5 bg-[#f9fafb] border-b border-[#e5e7eb] flex items-center justify-between shrink-0 flex-wrap gap-2">
            <div class="flex items-center gap-3">
              <span class="text-[#4b5563]">总字符: <strong class="text-[#111827]">{report()?.total_chars || 0}</strong></span>
              <span class="text-[#4b5563]">高危极限词: <strong class="text-rose-600">{report()?.high_risk_count || 0}</strong></span>
              <span class="text-[#4b5563]">中危夸大词: <strong class="text-amber-600">{report()?.medium_risk_count || 0}</strong></span>
            </div>
            <div class="flex items-center gap-1 bg-[#eeeeee] p-0.5 rounded">
              <button
                type="button"
                class={`px-2 py-0.5 rounded text-[11px] ${activeTab() === 'hits' ? 'bg-white shadow-xs font-semibold' : 'text-[#6b7280]'}`}
                onClick={() => setActiveTab('hits')}
              >
                违规清单 ({report()?.hits.length || 0})
              </button>
              <button
                type="button"
                class={`px-2 py-0.5 rounded text-[11px] ${activeTab() === 'preview' ? 'bg-white shadow-xs font-semibold' : 'text-[#6b7280]'}`}
                onClick={() => setActiveTab('preview')}
              >
                平替改写建议
              </button>
              <button
                type="button"
                class={`px-2 py-0.5 rounded text-[11px] ${activeTab() === 'words' ? 'bg-white shadow-xs font-semibold' : 'text-[#6b7280]'}`}
                onClick={() => setActiveTab('words')}
              >
                高频词频
              </button>
            </div>
          </div>

          <div class="flex-1 min-h-0 overflow-y-auto">
            <Show
              when={report() && report()!.total_hits > 0}
              fallback={
                <div class="h-full flex items-center justify-center p-8">
                  <Empty
                    icon="i-carbon-security"
                    description={report() ? '未检测到违规极限词，文案表现良好！' : '暂无排查记录'}
                    subtitle={report() ? '可放心使用或继续微调' : '在左侧输入文案并点击开始合规排查'}
                    tone={report() ? 'positive' : 'default'}
                  />
                </div>
              }
            >
              {/* 1. 违规清单 */}
              <Show when={activeTab() === 'hits'}>
                <div class="divide-y divide-[#f3f4f6]">
                  <For keyed={false} each={report()!.hits}>
                    {(h) => (
                      <div class="p-2.5 hover:bg-[#f9fafb] flex items-center justify-between gap-2 text-xs">
                        <div class="flex items-center gap-2">
                          <Tag type={h().level === 'high' ? 'danger' : 'warning'} size="sm">
                            {h().level === 'high' ? '极限高危' : '夸大违规'}
                          </Tag>
                          <span class="font-bold text-[#b91c1c] text-sm">{h().word}</span>
                          <span class="text-[#6b7280] font-mono">出现 {h().count} 次</span>
                          <span class="text-[11px] text-[#4b5563]">类别: {h().category}</span>
                        </div>
                        <div class="flex items-center gap-1.5 text-[11px]">
                          <span class="text-[#6b7280]">建议平替为:</span>
                          <span class="text-emerald-700 font-semibold bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                            {h().suggestion}
                          </span>
                        </div>
                      </div>
                    )}
                  </For>
                </div>
              </Show>

              {/* 2. 平替改写预览 */}
              <Show when={activeTab() === 'preview'}>
                <div class="p-3 flex flex-col h-full gap-2">
                  <div class="flex justify-end">
                    <Button size="sm" variant="secondary" onClick={copySanitized}>一键复制合规建议稿</Button>
                  </div>
                  <div class="flex-1 min-h-0 overflow-y-auto p-3 bg-[#f9fafb] border border-[#e5e7eb] rounded whitespace-pre-wrap font-sans select-text leading-relaxed text-[#374151]">
                    {report()!.sanitized_preview}
                  </div>
                </div>
              </Show>

              {/* 3. 词频排行 */}
              <Show when={activeTab() === 'words'}>
                <div class="p-3 space-y-1.5">
                  <For keyed={false} each={report()!.top_words}>
                    {(w, idx) => (
                      <div class="flex items-center justify-between px-2 py-1 bg-[#f9fafb] rounded text-xs">
                        <div class="flex items-center gap-2">
                          <span class="font-mono text-[#9ca3af] font-semibold w-4">#{idx + 1}</span>
                          <span class="font-semibold text-[#111827]">{w().word}</span>
                        </div>
                        <span class="font-mono text-[#4b5563] bg-white px-2 py-0.5 rounded border border-[#e5e7eb]">{w().frequency} 次</span>
                      </div>
                    )}
                  </For>
                </div>
              </Show>
            </Show>
          </div>
        </div>
      </div>
    </div>
  );
}
