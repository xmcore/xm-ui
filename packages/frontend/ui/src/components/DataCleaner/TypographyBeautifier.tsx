/**
 * TypographyBeautifier — 盘古之白规范排版、零宽隐形字符净化与 6 维字数精算看板
 * 沉淀至 @xmcore/ui 公共生态，专为公文、自媒体文案、学术论文与规范出版排版设计
 * 遵循 Solid 2.0 与单文件 ≤ 300 行死锁规范
 */
import { createSignal, Show } from 'solid-js';
import { Button, Checkbox, Tag, ProBadge, toast } from '../..';
import { writeSystemClipboardText } from '@xmcore/utils'

export interface TextMetricStats {
  total_chars: number;
  cjk_chars: number;
  latin_words: number;
  digits: number;
  punctuation_chars: number;
  whitespace_chars: number;
  non_whitespace_chars: number;
  lines: number;
  reading_time_minutes: number;
}

export interface TypographyFormatResult {
  formatted_text: string;
  removed_zero_width_count: number;
  fullwidth_converted_count: number;
  spaces_inserted_count: number;
  metrics_before: TextMetricStats;
  metrics_after: TextMetricStats;
}

export interface TypographyBeautifierProps {
  onFormat?: (
    text: string,
    pangu: boolean,
    cleanZero: boolean,
    fullwidth: boolean
  ) => Promise<TypographyFormatResult>;
}

export function TypographyBeautifier(props: TypographyBeautifierProps) {
  const [inputText, setInputText] = createSignal('');
  const [outputText, setOutputText] = createSignal('');
  const [result, setResult] = createSignal<TypographyFormatResult | null>(null);
  const [isProcessing, setIsProcessing] = createSignal(false);

  // 选项
  const [panguSpace, setPanguSpace] = createSignal(true);
  const [cleanZeroWidth, setCleanZeroWidth] = createSignal(true);
  const [convertFullwidth, setConvertFullwidth] = createSignal(true);

  const handleFillDemo = () => {
    // 包含中英无空格、全角数字、零宽字符的典型范例文案
    const demo = `2026年是X-Matrix团队发布的第3代SpeedText文本引擎。新版包含Rust底层加速，速度提升了100倍！
这里有全角字符：２０２６年ＡＢＣ测试，以及零宽不可见字符\u200B\u200C隐藏在文字当中。
根据GB/T标准规范，中文与English或123之间应当留有舒适的空白。`;
    setInputText(demo);
  };

  const handleExecute = async () => {
    const text = inputText();
    if (!text.trim()) return toast.warning('请输入待排版与度量的文本文档');
    setIsProcessing(true);
    try {
      if (props.onFormat) {
        const res = await props.onFormat(text, panguSpace(), cleanZeroWidth(), convertFullwidth());
        setResult(res);
        setOutputText(res.formatted_text);
        toast.success(
          `排版规范化完成：插入空格 ${res.spaces_inserted_count} 处，净化隐形字符 ${res.removed_zero_width_count} 个`
        );
      } else {
        // 本地演示 fallback
        setOutputText(text);
        toast.success('本地演示预览完成');
      }
    } catch (err) {
      toast.error(`排版失败: ${err}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCopy = async () => {
    const text = outputText();
    if (!text) return toast.warning('暂无排版结果可复制');
    try {
    await writeSystemClipboardText(text).then((ok) => { if (!ok) throw new Error('CLIPBOARD_WRITE_FAILED') });
      toast.success('已复制规范化排版文本');
    } catch {
      toast.error('复制失败');
    }
  };

  return (
    <div class="h-full w-full flex flex-col bg-white overflow-hidden text-xs select-none p-3 gap-3">
      {/* 顶部工具栏与策略开关 */}
      <div class="flex items-center justify-between pb-2 border-b border-[#e5e7eb] flex-wrap gap-2 shrink-0">
        <div class="flex items-center gap-4 flex-wrap">
          <label class="flex items-center gap-1.5 cursor-pointer text-[#374151]">
            <Checkbox checked={panguSpace()} onChange={(c) => setPanguSpace(c)} />
            <span>中英混排盘古之白 (加空格)</span>
          </label>
          <label class="flex items-center gap-1.5 cursor-pointer text-[#374151]">
            <Checkbox checked={cleanZeroWidth()} onChange={(c) => setCleanZeroWidth(c)} />
            <span>净化零宽不可见字符</span>
          </label>
          <label class="flex items-center gap-1.5 cursor-pointer text-[#374151]">
            <Checkbox checked={convertFullwidth()} onChange={(c) => setConvertFullwidth(c)} />
            <span>全角英数转半角 (如 １２３→123)</span>
          </label>
        </div>

        <div class="flex items-center gap-1.5">
          <Button variant="secondary" size="sm" onClick={handleFillDemo}>
            载入范例
          </Button>
          <Button variant="secondary" size="sm" onClick={() => { setInputText(''); setOutputText(''); setResult(null); }}>
            清空
          </Button>
          <Button variant="primary" size="sm" loading={isProcessing()} onClick={handleExecute}>
            开始规范排版
          </Button>
        </div>
      </div>

      {/* 6 维字数与精算看板 */}
      <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2 shrink-0">
        <div class="p-2 rounded border border-[#e5e7eb] bg-[#f9fafb] flex flex-col">
          <span class="text-[11px] text-[#6b7280]">中文字数 (CJK)</span>
          <span class="text-base font-bold text-[#1f2937] font-mono mt-0.5">
            {result()?.metrics_after.cjk_chars ?? '-'}
          </span>
        </div>
        <div class="p-2 rounded border border-[#e5e7eb] bg-[#f9fafb] flex flex-col">
          <span class="text-[11px] text-[#6b7280]">西文单词 (Words)</span>
          <span class="text-base font-bold text-[#1f2937] font-mono mt-0.5">
            {result()?.metrics_after.latin_words ?? '-'}
          </span>
        </div>
        <div class="p-2 rounded border border-[#e5e7eb] bg-[#f9fafb] flex flex-col">
          <span class="text-[11px] text-[#6b7280]">数字量 (Digits)</span>
          <span class="text-base font-bold text-[#1f2937] font-mono mt-0.5">
            {result()?.metrics_after.digits ?? '-'}
          </span>
        </div>
        <div class="p-2 rounded border border-[#e5e7eb] bg-[#f9fafb] flex flex-col">
          <span class="text-[11px] text-[#6b7280]">标点符号 (Punc)</span>
          <span class="text-base font-bold text-[#1f2937] font-mono mt-0.5">
            {result()?.metrics_after.punctuation_chars ?? '-'}
          </span>
        </div>
        <div class="p-2 rounded border border-[#e5e7eb] bg-[#f9fafb] flex flex-col">
          <span class="text-[11px] text-[#6b7280]">不含空格总字符</span>
          <span class="text-base font-bold text-[var(--brand,#f97316)] font-mono mt-0.5">
            {result()?.metrics_after.non_whitespace_chars ?? '-'}
          </span>
        </div>
        <div class="p-2 rounded border border-[#e5e7eb] bg-[#f9fafb] flex flex-col">
          <span class="text-[11px] text-[#6b7280]">预估朗读/阅读耗时</span>
          <span class="text-base font-bold text-[#059669] font-mono mt-0.5">
            {result() ? `${result()!.metrics_after.reading_time_minutes} 分` : '-'}
          </span>
        </div>
      </div>

      {/* 左右双栏：原始文案 vs 规范化结果 */}
      <div class="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* 左侧输入 */}
        <div class="flex flex-col border border-[#e5e7eb] rounded bg-[#fafafa] overflow-hidden">
          <div class="h-8 px-3 bg-[#f3f4f6] border-b border-[#e5e7eb] flex items-center justify-between text-[#6b7280] font-medium shrink-0">
            <span>原始未经排版文案</span>
            <span class="text-[11px] text-[#9ca3af]">
              {inputText().length} 字符
            </span>
          </div>
          <textarea
            class="flex-1 w-full p-2.5 bg-white text-xs text-[#1f2937] font-sans outline-none resize-none leading-relaxed border-none focus:ring-0 placeholder-[#9ca3af]"
            placeholder="粘贴待排版、去隐形字符或度量字数的文本..."
            value={inputText()}
            onInput={(e) => setInputText(e.currentTarget.value)}
          />
        </div>

        {/* 右侧输出 */}
        <div class="flex flex-col border border-[#e5e7eb] rounded bg-[#fafafa] overflow-hidden">
          <div class="h-8 px-3 bg-[#f3f4f6] border-b border-[#e5e7eb] flex items-center justify-between text-[#6b7280] font-medium shrink-0">
            <div class="flex items-center gap-1.5">
              <span>规范排版与净化结果</span>
              <Show when={result() && result()!.removed_zero_width_count > 0}>
                <Tag variant="success" size="sm">已净隐形字 {result()!.removed_zero_width_count}</Tag>
              </Show>
              <Show when={result() && result()!.spaces_inserted_count > 0}>
                <Tag variant="default" size="sm">插入间距 {result()!.spaces_inserted_count}</Tag>
              </Show>
            </div>
            <div class="flex items-center gap-2">
              <span class="text-[11px] text-[#9ca3af]">
                {outputText().length} 字符
              </span>
              <Button variant="secondary" size="sm" onClick={handleCopy} disabled={!outputText()}>
                复制排版文本
              </Button>
            </div>
          </div>
          <textarea
            readonly
            class="flex-1 w-full p-2.5 bg-white text-xs text-[#1f2937] font-sans outline-none resize-none leading-relaxed border-none focus:ring-0"
            placeholder="规范化排版后的文本将在此呈现..."
            value={outputText()}
          />
        </div>
      </div>

      {/* 底部排版指引规范 */}
      <div class="h-7 px-3 bg-[#f9fafb] border border-[#e5e7eb] rounded flex items-center justify-between text-[11px] text-[#6b7280] shrink-0">
        <div class="flex items-center gap-2">
          <ProBadge text="GB/T 标准" />
          <span>遵循中文文案排版规范：盘古之白间隙留白、去除全角杂质与恶意零宽字符</span>
        </div>
        <div class="flex items-center gap-2">
          <span>行数: {result()?.metrics_after.lines ?? 0}</span>
          <span class="text-[#d1d5db]">|</span>
          <span>总字符 (含空): {result()?.metrics_after.total_chars ?? 0}</span>
        </div>
      </div>
    </div>
  );
}
