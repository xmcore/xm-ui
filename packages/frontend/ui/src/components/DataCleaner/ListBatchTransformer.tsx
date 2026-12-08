/**
 * ListBatchTransformer — 列表行列维度变换与 SQL/JSON 批处理包装器
 * 沉淀至 @xmcore/ui 公共生态，支持换行/逗号/Tab/SQL IN/JSON 数组秒级互转与前后缀包装
 * 遵循 Solid 2.0 与单文件 ≤ 300 行死锁规范
 */
import { createSignal, Show } from 'solid-js';
import { Button, Input, Checkbox, Select, Empty, toast } from '../..';
import { writeSystemClipboardText } from '@xmcore/utils'

export interface ListTransformOptions {
  input_delimiter: string;
  output_delimiter: string;
  quote_char: string;
  prefix: string;
  suffix: string;
  deduplicate: boolean;
  trim_whitespace: boolean;
  remove_empty: boolean;
  batch_size: number;
}

export interface ListTransformResult {
  total_input_items: number;
  total_output_items: number;
  transformed_text: string;
  sql_in_preview: string;
  json_array_preview: string;
}

export interface ListBatchTransformerProps {
  onTransform?: (text: string, opts: ListTransformOptions) => Promise<ListTransformResult>;
}

export function ListBatchTransformer(props: ListBatchTransformerProps) {
  const [inputText, setInputText] = createSignal('');
  const [outputText, setOutputText] = createSignal('');
  const [sqlPreview, setSqlPreview] = createSignal('');
  const [jsonPreview, setJsonPreview] = createSignal('');
  const [activeView, setActiveView] = createSignal<'result' | 'sql' | 'json'>('result');

  // 选项
  const [inputDelim, setInputDelim] = createSignal('auto');
  const [outputDelim, setOutputDelim] = createSignal('comma');
  const [quoteChar, setQuoteChar] = createSignal('none');
  const [prefix, setPrefix] = createSignal('');
  const [suffix, setSuffix] = createSignal('');
  const [dedup, setDedup] = createSignal(true);
  const [trim, setTrim] = createSignal(true);
  const [removeEmpty, setRemoveEmpty] = createSignal(true);
  const [batchSize, setBatchSize] = createSignal(0);
  const [isProcessing, setIsProcessing] = createSignal(false);

  const handleFillDemo = () => {
    setInputText(`ORD-2026-001\nORD-2026-002\nORD-2026-003\nORD-2026-002\nORD-2026-005`);
  };

  const executeTransform = async () => {
    const text = inputText();
    if (!text.trim()) return toast.warning('请输入待处理的列表内容');
    setIsProcessing(true);
    try {
      const opts: ListTransformOptions = {
        input_delimiter: inputDelim(),
        output_delimiter: outputDelim(),
        quote_char: quoteChar(),
        prefix: prefix(),
        suffix: suffix(),
        deduplicate: dedup(),
        trim_whitespace: trim(),
        remove_empty: removeEmpty(),
        batch_size: batchSize(),
      };

      if (props.onTransform) {
        const res = await props.onTransform(text, opts);
        setOutputText(res.transformed_text);
        setSqlPreview(res.sql_in_preview);
        setJsonPreview(res.json_array_preview);
        toast.success(`转换完成: 输入 ${res.total_input_items} 项 ➔ 输出 ${res.total_output_items} 项`);
      } else {
        const items = text.split('\n').map((s) => s.trim()).filter(Boolean);
        setOutputText(items.join(', '));
        setSqlPreview(`IN (${items.map((i) => `'${i}'`).join(', ')})`);
        setJsonPreview(JSON.stringify(items, null, 2));
      }
    } catch (err) {
      toast.error(`转换失败: ${err}`);
    } finally {
      setIsProcessing(false);
    }
  };

  // 预设快捷模板
  const applyPreset = (preset: 'comma' | 'newline' | 'sql' | 'json' | 'quote') => {
    switch (preset) {
      case 'comma':
        setOutputDelim('comma');
        setQuoteChar('none');
        setActiveView('result');
        break;
      case 'newline':
        setOutputDelim('newline');
        setQuoteChar('none');
        setActiveView('result');
        break;
      case 'sql':
        setOutputDelim('comma');
        setQuoteChar('single');
        setActiveView('sql');
        break;
      case 'json':
        setActiveView('json');
        break;
      case 'quote':
        setOutputDelim('comma');
        setQuoteChar('double');
        setActiveView('result');
        break;
    }
    executeTransform();
  };

  const copyResult = async (content: string) => {
    if (!content) return toast.warning('暂无结果可复制');
    await writeSystemClipboardText(content).then((ok) => { if (!ok) throw new Error('CLIPBOARD_WRITE_FAILED') });
    toast.success('已复制结果至剪贴板');
  };

  return (
    <div class="h-full w-full flex flex-col bg-white overflow-hidden text-xs select-none p-3 gap-2.5">
      {/* 顶部常用预设快捷栏 */}
      <div class="flex items-center justify-between pb-2 border-b border-[#e5e7eb] flex-wrap gap-2 shrink-0">
        <div class="flex items-center gap-1.5 flex-wrap">
          <span class="text-[#374151] font-semibold mr-1">常用快捷预设:</span>
          <Button size="sm" variant="secondary" onClick={() => applyPreset('comma')}>转逗号一行 (a, b, c)</Button>
          <Button size="sm" variant="secondary" onClick={() => applyPreset('newline')}>转多行列表</Button>
          <Button size="sm" variant="secondary" onClick={() => applyPreset('sql')}>转 SQL IN 条件</Button>
          <Button size="sm" variant="secondary" onClick={() => applyPreset('json')}>转 JSON 数组</Button>
          <Button size="sm" variant="secondary" onClick={() => applyPreset('quote')}>双引号包裹 ("a", "b")</Button>
        </div>
        <div class="flex items-center gap-2">
          <Button size="sm" variant="ghost" onClick={handleFillDemo}>填入示例</Button>
          <Button size="sm" variant="primary" onClick={executeTransform} loading={isProcessing()}>
            <span>执行转换</span>
          </Button>
        </div>
      </div>

      {/* 细粒度控制栏 */}
      <div class="p-2 bg-[#f9fafb] border border-[#e5e7eb] rounded flex items-center gap-4 flex-wrap text-xs shrink-0">
        <div class="flex items-center gap-1.5">
          <span class="text-[#4b5563]">输出分隔:</span>
          <Select
            value={outputDelim()}
            onChange={setOutputDelim}
            options={[
              { label: '逗号 (, )', value: 'comma' },
              { label: '换行符 (\\n)', value: 'newline' },
              { label: '制表符 (Tab)', value: 'tab' },
              { label: '空格 (Space)', value: 'space' },
              { label: '分号 (; )', value: 'semicolon' },
            ]}
          />
        </div>

        <div class="flex items-center gap-1.5">
          <span class="text-[#4b5563]">项加引号:</span>
          <Select
            value={quoteChar()}
            onChange={setQuoteChar}
            options={[
              { label: '不加引号', value: 'none' },
              { label: '单引号 (\'item\')', value: 'single' },
              { label: '双引号 ("item")', value: 'double' },
              { label: '反引号 (`item`)', value: 'backtick' },
            ]}
          />
        </div>

        <div class="flex items-center gap-2">
          <Checkbox checked={dedup()} onChange={setDedup} label="自动去重" />
          <Checkbox checked={trim()} onChange={setTrim} label="去除首尾空格" />
          <Checkbox checked={removeEmpty()} onChange={setRemoveEmpty} label="剔除空项" />
        </div>
      </div>

      {/* 主体两栏 */}
      <div class="flex-1 min-h-0 flex gap-3">
        <div class="w-1/2 flex flex-col gap-2">
          <label class="text-[#374151] font-medium">输入源列表（多行或指定分隔符）</label>
          <textarea
            class="flex-1 p-3 font-mono text-xs bg-[#f9fafb] border border-[#e5e7eb] rounded resize-none outline-none leading-5 select-text"
            value={inputText()}
            onInput={(e) => setInputText(e.currentTarget.value)}
            placeholder="粘贴待处理的数据列或单号清单..."
          />
        </div>

        <div class="w-1/2 bg-white border border-[#e5e7eb] rounded flex flex-col overflow-hidden">
          <div class="h-9 px-3 bg-[#f9fafb] border-b border-[#e5e7eb] flex items-center justify-between shrink-0">
            <div class="flex items-center gap-1 bg-[#eeeeee] p-0.5 rounded">
              <button
                type="button"
                class={`px-2 py-0.5 rounded text-[11px] ${activeView() === 'result' ? 'bg-white shadow-xs font-semibold' : 'text-[#6b7280]'}`}
                onClick={() => setActiveView('result')}
              >
                转换结果
              </button>
              <button
                type="button"
                class={`px-2 py-0.5 rounded text-[11px] ${activeView() === 'sql' ? 'bg-white shadow-xs font-semibold' : 'text-[#6b7280]'}`}
                onClick={() => setActiveView('sql')}
              >
                SQL IN 语句
              </button>
              <button
                type="button"
                class={`px-2 py-0.5 rounded text-[11px] ${activeView() === 'json' ? 'bg-white shadow-xs font-semibold' : 'text-[#6b7280]'}`}
                onClick={() => setActiveView('json')}
              >
                JSON 数组
              </button>
            </div>
            <Button
              size="sm"
              variant="secondary"
              onClick={() =>
                copyResult(
                  activeView() === 'sql'
                    ? sqlPreview()
                    : activeView() === 'json'
                    ? jsonPreview()
                    : outputText()
                )
              }
            >
              一键复制当前视图
            </Button>
          </div>

          <div class="flex-1 min-h-0 overflow-y-auto p-3 font-mono text-xs select-text whitespace-pre-wrap text-[#1f2937]">
            <Show
              when={outputText() || sqlPreview() || jsonPreview()}
              fallback={
                <div class="h-full flex items-center justify-center p-8">
                  <Empty
                    icon="i-carbon-table-split"
                    description="暂无转换结果"
                    subtitle="在左侧输入列表并点击上方快捷预设或执行转换"
                  />
                </div>
              }
            >
              <Show when={activeView() === 'result'}>{outputText()}</Show>
              <Show when={activeView() === 'sql'}>{sqlPreview()}</Show>
              <Show when={activeView() === 'json'}>{jsonPreview()}</Show>
            </Show>
          </div>
        </div>
      </div>
    </div>
  );
}
