/**
 * CodecStudio — 现代极速编解码与离线安全哈希工作台
 * 沉淀至 @xmcore/ui 公共生态，支持 URL/Unicode/Base64/Hex 双向互转与 SHA256 哈希计算
 * 遵循 Solid 2.0 与单文件 ≤ 300 行死锁规范
 */
import { createSignal, Show, For } from 'solid-js';
import { Button, Tag, ProBadge, toast } from '../..';
import { writeSystemClipboardText } from '@xmcore/utils'

export type CodecMode =
  | 'url_encode'
  | 'url_decode'
  | 'unicode_encode'
  | 'unicode_decode'
  | 'base64_encode'
  | 'base64_decode'
  | 'hex_encode'
  | 'hex_decode'
  | 'sha256';

export interface CodecResult {
  mode: string;
  input_len: number;
  output_len: number;
  output: string;
  error?: string;
}

export interface CodecStudioProps {
  onExecute?: (mode: CodecMode, input: string) => Promise<CodecResult>;
}

interface ModeOption {
  key: CodecMode;
  label: string;
  category: 'web' | 'crypto' | 'binary';
}

const MODES: ModeOption[] = [
  { key: 'url_encode', label: 'URL 编码', category: 'web' },
  { key: 'url_decode', label: 'URL 解码', category: 'web' },
  { key: 'unicode_encode', label: 'Unicode 转义', category: 'web' },
  { key: 'unicode_decode', label: 'Unicode 还原', category: 'web' },
  { key: 'base64_encode', label: 'Base64 编码', category: 'binary' },
  { key: 'base64_decode', label: 'Base64 解码', category: 'binary' },
  { key: 'hex_encode', label: 'Hex 16进制编码', category: 'binary' },
  { key: 'hex_decode', label: 'Hex 16进制解码', category: 'binary' },
  { key: 'sha256', label: 'SHA-256 哈希', category: 'crypto' },
];

export function CodecStudio(props: CodecStudioProps) {
  const [currentMode, setCurrentMode] = createSignal<CodecMode>('url_encode');
  const [inputText, setInputText] = createSignal('');
  const [outputText, setOutputText] = createSignal('');
  const [errorMessage, setErrorMessage] = createSignal<string | null>(null);
  const [isProcessing, setIsProcessing] = createSignal(false);

  const handleFillDemo = () => {
    switch (currentMode()) {
      case 'url_encode':
        setInputText('https://speedtext.x-matrix.com/search?keyword=工业级数据清洗&category=文本工具');
        break;
      case 'url_decode':
        setInputText('https://speedtext.x-matrix.com/search?keyword=%E5%B7%A5%E4%B8%9A%E7%BA%A7%E6%95%B0%E6%8D%AE%E6%B8%85%E6%B4%97');
        break;
      case 'unicode_encode':
        setInputText('极速文本 SpeedText 2026');
        break;
      case 'unicode_decode':
        setInputText('\\u6781\\u901f\\u6587\\u672c SpeedText 2026');
        break;
      case 'base64_encode':
        setInputText('X-Matrix SpeedText: 高性能本地化文本处理工作台');
        break;
      case 'base64_decode':
        setInputText('WC1NYXRyaXggU3BlZWRUZXh0OiDpq5jmgKfoo73mnKzlnLDljJbml Broadway=');
        break;
      case 'hex_encode':
        setInputText('SpeedText');
        break;
      case 'hex_decode':
        setInputText('537065656454657874');
        break;
      case 'sha256':
        setInputText('speedtext-offline-safety-token-2026');
        break;
    }
  };

  const handleRun = async () => {
    const text = inputText();
    if (!text.trim()) return toast.warning('请输入待处理的内容');
    setIsProcessing(true);
    setErrorMessage(null);
    try {
      if (props.onExecute) {
        const res = await props.onExecute(currentMode(), text);
        if (res.error) {
          setErrorMessage(res.error);
          setOutputText('');
          toast.error(`处理异常: ${res.error}`);
        } else {
          setOutputText(res.output);
          toast.success('转换完成');
        }
      } else {
        // 前端 Fallback 演示
        if (currentMode() === 'url_encode') {
          setOutputText(encodeURIComponent(text));
        } else if (currentMode() === 'url_decode') {
          setOutputText(decodeURIComponent(text));
        } else {
          setOutputText(`[预览输出] ${text}`);
        }
        toast.success('处理完成 (本地演示)');
      }
    } catch (err) {
      setErrorMessage(String(err));
      toast.error(`执行失败: ${err}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSwap = () => {
    if (currentMode() === 'sha256') {
      return toast.warning('哈希计算属于单向不可逆算法，无法倒置交换');
    }
    const curOut = outputText();
    const curIn = inputText();
    setInputText(curOut);
    setOutputText(curIn);

    // 自动切换互逆模式
    const reverseMap: Partial<Record<CodecMode, CodecMode>> = {
      url_encode: 'url_decode',
      url_decode: 'url_encode',
      unicode_encode: 'unicode_decode',
      unicode_decode: 'unicode_encode',
      base64_encode: 'base64_decode',
      base64_decode: 'base64_encode',
      hex_encode: 'hex_decode',
      hex_decode: 'hex_encode',
    };
    const target = reverseMap[currentMode()];
    if (target) setCurrentMode(target);
    toast.success('已颠倒输入输出方向');
  };

  const handleCopy = async () => {
    const text = outputText();
    if (!text) return toast.warning('暂无输出内容可复制');
    try {
    await writeSystemClipboardText(text).then((ok) => { if (!ok) throw new Error('CLIPBOARD_WRITE_FAILED') });
      toast.success('已复制到剪切板');
    } catch {
      toast.error('复制失败');
    }
  };

  return (
    <div class="h-full w-full flex flex-col bg-white overflow-hidden text-xs select-none p-3 gap-3">
      {/* 顶部模式切换药丸组 */}
      <div class="flex items-center justify-between pb-2 border-b border-[#e5e7eb] flex-wrap gap-2 shrink-0">
        <div class="flex items-center gap-1.5 flex-wrap">
          <For keyed={false} each={MODES}>
            {(item) => (
              <button
                type="button"
                onClick={() => setCurrentMode(item().key)}
                class={`px-2.5 py-1 rounded text-xs transition-colors font-medium ${
                  currentMode() === item().key
                    ? 'bg-[var(--brand,#f97316)] text-white shadow-sm'
                    : 'bg-[#f3f4f6] text-[#4b5563] hover:bg-[#e5e7eb]'
                }`}
              >
                {item().label}
              </button>
            )}
          </For>
        </div>
        <div class="flex items-center gap-1.5">
          <Button variant="secondary" size="sm" onClick={handleFillDemo}>
            示例
          </Button>
          <Button variant="secondary" size="sm" onClick={() => { setInputText(''); setOutputText(''); setErrorMessage(null); }}>
            清空
          </Button>
          <Button variant="secondary" size="sm" onClick={handleSwap}>
            反向颠倒
          </Button>
          <Button variant="primary" size="sm" loading={isProcessing()} onClick={handleRun}>
            立即执行
          </Button>
        </div>
      </div>

      {/* 左右双栏工作区 */}
      <div class="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* 输入面板 */}
        <div class="flex flex-col border border-[#e5e7eb] rounded bg-[#fafafa] overflow-hidden">
          <div class="h-8 px-3 bg-[#f3f4f6] border-b border-[#e5e7eb] flex items-center justify-between text-[#6b7280] font-medium shrink-0">
            <span class="flex items-center gap-1.5">
              <span>原始输入内容</span>
              <ProBadge text="UTF-8" />
            </span>
            <span class="text-[11px] text-[#9ca3af]">
              {inputText().length} 字符
            </span>
          </div>
          <textarea
            class="flex-1 w-full p-2.5 bg-white text-xs text-[#1f2937] font-mono outline-none resize-none leading-relaxed border-none focus:ring-0 placeholder-[#9ca3af]"
            placeholder="请在此输入或粘贴需要编码、解码或计算哈希的文本..."
            value={inputText()}
            onInput={(e) => setInputText(e.currentTarget.value)}
          />
        </div>

        {/* 输出面板 */}
        <div class="flex flex-col border border-[#e5e7eb] rounded bg-[#fafafa] overflow-hidden">
          <div class="h-8 px-3 bg-[#f3f4f6] border-b border-[#e5e7eb] flex items-center justify-between text-[#6b7280] font-medium shrink-0">
            <span class="flex items-center gap-1.5">
              <span>转换结果输出</span>
              <Show when={currentMode() === 'sha256'}>
                <Tag variant="default" size="sm">256-bit Hex</Tag>
              </Show>
            </span>
            <div class="flex items-center gap-2">
              <span class="text-[11px] text-[#9ca3af]">
                {outputText().length} 字符
              </span>
              <Button variant="secondary" size="sm" onClick={handleCopy} disabled={!outputText()}>
                复制结果
              </Button>
            </div>
          </div>

          <div class="flex-1 w-full bg-white relative overflow-hidden flex flex-col">
            <Show when={errorMessage()}>
              <div class="p-3 m-2.5 rounded bg-[#fef2f2] border border-[#fecaca] text-[#dc2626] text-xs">
                <div class="font-semibold mb-1">解码处理失败</div>
                <div class="font-mono text-[11px]">{errorMessage()}</div>
              </div>
            </Show>
            <textarea
              readonly
              class="flex-1 w-full p-2.5 bg-white text-xs text-[#1f2937] font-mono outline-none resize-none leading-relaxed border-none focus:ring-0"
              placeholder="转换输出结果将在此即时显现..."
              value={outputText()}
            />
          </div>
        </div>
      </div>

      {/* 底部技术度量与安全状态 */}
      <div class="h-7 px-3 bg-[#f9fafb] border border-[#e5e7eb] rounded flex items-center justify-between text-[11px] text-[#6b7280] shrink-0">
        <div class="flex items-center gap-3">
          <span>算法动力：Rust 离线原生沙箱</span>
          <span>执行模式：{currentMode()}</span>
        </div>
        <div class="flex items-center gap-2">
          <span class="inline-block w-2 h-2 rounded-full bg-[var(--brand)]"></span>
          <span class="text-[var(--brand)] font-medium">离线纯净处理，无数据外传风险</span>
        </div>
      </div>
    </div>
  );
}
