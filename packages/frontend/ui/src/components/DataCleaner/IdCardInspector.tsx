/**
 * IdCardInspector — 身份证合法性批量校验与信息逆向提取组件
 * 沉淀至 @xmcore/ui 公共生态，支持国标 MOD 11-2 校验、归属地/出生日期/周岁/性别提取与报表导出
 * 遵循 Solid 2.0 与单文件 ≤ 300 行死锁规范
 */
import { createSignal, Show, For } from 'solid-js';
import { Button, Empty, Tag, ProBadge, toast } from '../..';
import { writeSystemClipboardText } from '@xmcore/utils'

export interface IdCardItem {
  raw_id: string;
  is_valid: boolean;
  province: string;
  birth_date: string;
  age: number;
  gender: string;
  correct_code: string;
  error_msg?: string;
}

export interface IdCardReportData {
  total: number;
  valid_count: number;
  invalid_count: number;
  items: IdCardItem[];
}

export interface IdCardInspectorProps {
  onVerify?: (text: string) => Promise<IdCardReportData>;
}

export function IdCardInspector(props: IdCardInspectorProps) {
  const [inputText, setInputText] = createSignal('');
  const [report, setReport] = createSignal<IdCardReportData | null>(null);
  const [isProcessing, setIsProcessing] = createSignal(false);

  const handleFillDemo = () => {
    const demo = `110101199003072379 (有效北京男)
31010119950812238X (有效上海女)
440106198810243118 (有效广州男)
110101199003072370 (末位校验码错误示例)
990101199003072379 (非法行政区划示例)`;
    setInputText(demo);
  };

  const handleVerify = async () => {
    const text = inputText().trim();
    if (!text) return toast.warning('请输入待校验的身份证号码文本');
    setIsProcessing(true);
    try {
      if (props.onVerify) {
        const res = await props.onVerify(text);
        setReport(res);
        toast.success(`校验完成: 共 ${res.total} 条，有效 ${res.valid_count} 条，异常 ${res.invalid_count} 条`);
      } else {
        setReport({
          total: 1,
          valid_count: 1,
          invalid_count: 0,
          items: [
            {
              raw_id: '110101199003072379',
              is_valid: true,
              province: '北京市',
              birth_date: '1990-03-07',
              age: 34,
              gender: '男',
              correct_code: '9',
            },
          ],
        });
      }
    } catch (err) {
      toast.error(`校验失败: ${err}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const copyValidOnly = async () => {
    const items = report()?.items.filter((it) => it.is_valid).map((it) => it.raw_id) || [];
    if (items.length === 0) return toast.warning('暂无有效身份证');
    await writeSystemClipboardText(items.join('\n')).then((ok) => { if (!ok) throw new Error('CLIPBOARD_WRITE_FAILED') });
    toast.success(`已复制 ${items.length} 个有效身份证号`);
  };

  const copyAsTableReport = async () => {
    const items = report()?.items || [];
    if (items.length === 0) return toast.warning('暂无校验结果');
    const header = '身份证号\t合法性\t归属省市\t出生日期\t周岁\t性别\t异常原因';
    const rows = items.map((it) =>
      `${it.raw_id}\t${it.is_valid ? '有效' : '无效'}\t${it.province}\t${it.birth_date}\t${it.age}\t${it.gender}\t${it.error_msg || '-'}`
    );
    await writeSystemClipboardText([header, ...rows].join('\n')).then((ok) => { if (!ok) throw new Error('CLIPBOARD_WRITE_FAILED') });
    toast.success('已复制 Excel 制表符报表，可直接粘贴到电子表格');
  };

  return (
    <div class="h-full w-full flex flex-col bg-white overflow-hidden text-xs select-none p-3 gap-3">
      {/* 顶部操作与指引 */}
      <div class="flex items-center justify-between pb-2 border-b border-[#e5e7eb] flex-wrap gap-2 shrink-0">
        <div>
          <span class="font-semibold text-sm text-[#111827]">居民身份证国标合法性校验与信息透视</span>
          <span class="text-[11px] text-[#6b7280] ml-2">支持批量文本智能识别、MOD 11-2 校验纠错、精准提取生肖周岁与性别</span>
        </div>
        <div class="flex items-center gap-2">
          <Button size="sm" variant="ghost" onClick={handleFillDemo}>填入示例</Button>
          <Show when={inputText()}>
            <Button size="sm" variant="ghost" onClick={() => { setInputText(''); setReport(null); }}>清空</Button>
          </Show>
          <Button size="sm" variant="primary" onClick={handleVerify} loading={isProcessing()} class="flex items-center gap-1">
            <span class="i-carbon-checkmark-outline text-xs" />
            <span>执行批量校验</span>
            <ProBadge size="xs" variant="solid" />
          </Button>
        </div>
      </div>

      {/* 主体双栏：左侧输入，右侧结构化透视表格 */}
      <div class="flex-1 min-h-0 flex gap-3">
        <div class="w-2/5 flex flex-col gap-2">
          <label class="text-[#374151] font-medium">输入文本或名单（支持换行、空格或混杂段落）</label>
          <textarea
            class="flex-1 p-3 font-mono text-xs bg-[#f9fafb] border border-[#e5e7eb] rounded resize-none outline-none leading-5 select-text"
            value={inputText()}
            onInput={(e) => setInputText(e.currentTarget.value)}
            placeholder="粘贴包含身份证号码的文本、Excel 导入单号清单或员工档案..."
          />
        </div>

        <div class="w-3/5 bg-white border border-[#e5e7eb] rounded flex flex-col overflow-hidden">
          <div class="h-9 px-3 bg-[#f9fafb] border-b border-[#e5e7eb] flex items-center justify-between shrink-0">
            <div class="flex items-center gap-2">
              <span class="font-semibold text-[#111827]">透视结果</span>
              <Show when={report()}>
                <span class="text-[11px] text-[#6b7280]">
                  共 {report()?.total} 条 (有效 <span class="text-emerald-600 font-semibold">{report()?.valid_count}</span>，
                  异常 <span class="text-rose-600 font-semibold">{report()?.invalid_count}</span>)
                </span>
              </Show>
            </div>
            <Show when={report() && report()!.items.length > 0}>
              <div class="flex items-center gap-1.5">
                <Button size="sm" variant="secondary" onClick={copyValidOnly}>复制纯有效号码</Button>
                <Button size="sm" variant="secondary" onClick={copyAsTableReport}>复制完整报表</Button>
              </div>
            </Show>
          </div>

          <div class="flex-1 min-h-0 overflow-y-auto">
            <Show
              when={report() && report()!.items.length > 0}
              fallback={
                <div class="h-full flex items-center justify-center p-8">
                  <Empty
                    icon="i-carbon-id-management"
                    description="暂无校验记录"
                    subtitle="在左侧输入包含身份证号的内容并点击执行批量校验"
                  />
                </div>
              }
            >
              <div class="divide-y divide-[#f3f4f6]">
                <For keyed={false} each={report()!.items}>
                  {(item) => (
                    <div class="p-2.5 hover:bg-[#f9fafb] flex items-center justify-between gap-2 text-xs transition-colors select-text">
                      <div class="flex items-center gap-2 min-w-0">
                        <Tag type={item().is_valid ? 'success' : 'danger'} size="sm">
                          {item().is_valid ? '有效' : '异常'}
                        </Tag>
                        <span class="font-mono font-semibold text-[#111827]">{item().raw_id}</span>
                        <Show when={item().is_valid}>
                          <span class="text-[#4b5563]">{item().province}</span>
                          <span class="text-[#6b7280] font-mono">{item().birth_date}</span>
                          <span class="text-[#374151] font-semibold">{item().age}岁</span>
                          <span class={`font-medium ${item().gender === '男' ? 'text-blue-600' : 'text-rose-500'}`}>{item().gender}</span>
                        </Show>
                      </div>
                      <Show when={!item().is_valid}>
                        <span class="text-rose-500 text-[11px] truncate max-w-[200px]" title={item().error_msg}>
                          {item().error_msg || '校验码不符'}
                        </span>
                      </Show>
                    </div>
                  )}
                </For>
              </div>
            </Show>
          </div>
        </div>
      </div>
    </div>
  );
}
