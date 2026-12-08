import { createMemo, createSignal, JSX, Show } from '../utils/solidCompat';
import { Alert } from './Alert';
import { Button } from './Button';
import { Input } from './Input';
import { Select, SelectOption } from './Select';

export interface AiModelConfig {
  baseUrl: string;
  apiKey: string;
  model: string;
  provider?: string;
}

export interface AiProviderPreset {
  key: string;
  label: string;
  baseUrl: string;
  models: string[];
  desc?: string;
}

export const DEFAULT_AI_PROVIDERS: AiProviderPreset[] = [
  { key: 'deepseek', label: 'DeepSeek (深度求索 · 官方推荐)', baseUrl: 'https://api.deepseek.com/v1', models: ['deepseek-chat', 'deepseek-reasoner'], desc: '性价比极高，中文理解与网感顶尖' },
  { key: 'zhipu', label: '智谱清言 (GLM-4 · 免费高并发)', baseUrl: 'https://open.bigmodel.cn/api/paas/v4', models: ['glm-4-flash', 'glm-4-air', 'glm-4-plus'], desc: '官方提供免费调用额度，响应极速' },
  { key: 'qwen', label: '阿里通义千问 (Qwen)', baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1', models: ['qwen-plus', 'qwen-turbo', 'qwen-max'], desc: '中文表达出众，适合自媒体脚本拆解' },
  { key: 'moonshot', label: '月之暗面 (Kimi / Moonshot)', baseUrl: 'https://api.moonshot.cn/v1', models: ['moonshot-v1-8k', 'moonshot-v1-32k', 'kimi-k2-0711-preview'], desc: '长文本与互动脚本策划专家' },
  { key: 'siliconflow', label: '硅基流动 (SiliconFlow)', baseUrl: 'https://api.siliconflow.cn/v1', models: ['deepseek-ai/DeepSeek-V3', 'deepseek-ai/DeepSeek-R1', 'Qwen/Qwen2.5-72B-Instruct'], desc: '聚合开源顶尖大模型，高稳定性' },
  { key: 'openai', label: 'OpenAI (官方接口)', baseUrl: 'https://api.openai.com/v1', models: ['gpt-4o-mini', 'gpt-4o', 'o3-mini'], desc: '全球顶尖多模态通用模型' },
  { key: 'ollama', label: '本地 Ollama (局域网自建)', baseUrl: 'http://localhost:11434/v1', models: ['deepseek-r1:8b', 'qwen2.5:7b', 'llama3.1:8b'], desc: '离线纯本地运行，数据 100% 隐私' },
  { key: 'custom', label: '自定义 / 兼容 OneAPI 服务商', baseUrl: '', models: [], desc: '自主填入第三方网关地址与模型名' },
];

export interface AiModelConfigFormProps {
  value: AiModelConfig;
  onChange: (cfg: AiModelConfig) => void;
  onTest?: (cfg: AiModelConfig) => Promise<string>;
  disabled?: boolean;
  class?: string;
  style?: JSX.CSSProperties;
}

export function AiModelConfigForm(props: AiModelConfigFormProps) {
  const [testing, setTesting] = createSignal(false);
  const [testResult, setTestResult] = createSignal<{ ok: boolean; message: string; elapsedMs?: number } | null>(null);

  const currentProviderKey = createMemo(() => {
    const cleanUrl = (props.value.baseUrl || '').trim().replace(/\/+$/, '');
    const hit = DEFAULT_AI_PROVIDERS.find((p) => p.key !== 'custom' && p.baseUrl.trim().replace(/\/+$/, '') === cleanUrl);
    return hit ? hit.key : 'custom';
  });

  const providerOptions: SelectOption[] = DEFAULT_AI_PROVIDERS.map((p) => ({
    value: p.key,
    label: p.label,
    desc: p.desc,
  }));

  const modelOptions = createMemo<SelectOption[]>(() => {
    const key = currentProviderKey();
    const preset = DEFAULT_AI_PROVIDERS.find((p) => p.key === key);
    if (!preset || preset.key === 'custom') return [];
    return preset.models.map((m) => ({ value: m, label: m }));
  });

  const handleProviderChange = (key: string) => {
    const target = DEFAULT_AI_PROVIDERS.find((p) => p.key === key);
    if (!target || target.key === 'custom') {
      props.onChange({ ...props.value, provider: 'custom' });
      return;
    }
    props.onChange({
      baseUrl: target.baseUrl,
      apiKey: props.value.apiKey,
      model: target.models[0] || '',
      provider: target.key,
    });
    setTestResult(null);
  };

  const handleTestConnection = async () => {
    const cfg = props.value;
    if (!cfg.baseUrl) {
      setTestResult({ ok: false, message: '请先填写或选择 API Base URL' });
      return;
    }
    if (!cfg.model) {
      setTestResult({ ok: false, message: '请先填写或选择模型名称 (Model)' });
      return;
    }

    setTesting(true);
    setTestResult(null);
    const startTime = Date.now();
    try {
      if (props.onTest) {
        const msg = await props.onTest(cfg);
        setTestResult({ ok: true, message: msg, elapsedMs: Date.now() - startTime });
      } else {
        const base = cfg.baseUrl.trim().replace(/\/+$/, '');
        const endpoint = base.endsWith('/chat/completions') ? base : `${base}/chat/completions`;
        const resp = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(cfg.apiKey ? { Authorization: `Bearer ${cfg.apiKey.trim()}` } : {}),
          },
          body: JSON.stringify({
            model: cfg.model.trim(),
            messages: [{ role: 'user', content: 'Ping' }],
            max_tokens: 16,
            temperature: 0,
          }),
        });
        const elapsed = Date.now() - startTime;
        if (!resp.ok) {
          const body = await resp.text().catch(() => '');
          throw new Error(`接口响应异常 (${resp.status}): ${body.slice(0, 200)}`);
        }
        const json = await resp.json();
        const content = json?.choices?.[0]?.message?.content || json?.choices?.[0]?.text || 'Pong';
        setTestResult({
          ok: true,
          message: `连接成功！耗时 ${elapsed}ms，模型回复：${content.trim().slice(0, 60)}`,
          elapsedMs: elapsed,
        });
      }
    } catch (e: any) {
      setTestResult({
        ok: false,
        message: e?.message || '网络连接超时或鉴权失败，请检查 API Key 与地址',
      });
    } finally {
      setTesting(false);
    }
  };

  return (
    <div class={`flex flex-col gap-3.5 ${props.class || ''}`} style={props.style}>
      {/* 1. 服务商下拉选择 */}
      <div class="flex flex-col gap-1.5">
        <label class="text-xs font-semibold text-[var(--text-primary,#111827)] flex items-center justify-between">
          <span>AI 服务商 / 预设引擎</span>
          <span class="text-[11px] text-[var(--brand)] font-normal">选择后自动填入推荐参数</span>
        </label>
        <Select
          options={providerOptions}
          value={currentProviderKey()}
          onChange={handleProviderChange}
          placeholder="选择 AI 服务商与推荐配置"
          size="sm"
          disabled={props.disabled}
        />
      </div>

      {/* 2. API Key / 凭据输入 */}
      <div class="flex flex-col gap-1.5">
        <label class="text-xs font-semibold text-[var(--text-primary,#111827)] flex items-center justify-between">
          <span>API Key / Token (凭据)</span>
          <span class="text-[11px] text-[#9CA3AF] font-normal">本地 SQLite 存储，绝不上报</span>
        </label>
        <Input
          size="sm"
          type="password"
          placeholder="填入您的 API Key (如 sk-...，本地模型无需鉴权可留空)"
          value={props.value.apiKey || ''}
          disabled={props.disabled}
          onInput={(e) => props.onChange({ ...props.value, apiKey: e.currentTarget.value })}
        />
      </div>

      {/* 3. API Base URL 与 模型名称 */}
      <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div class="flex flex-col gap-1.5">
          <label class="text-xs font-semibold text-[var(--text-primary,#111827)]">API Base URL</label>
          <Input
            size="sm"
            placeholder="https://api.deepseek.com/v1"
            value={props.value.baseUrl || ''}
            disabled={props.disabled}
            onInput={(e) => props.onChange({ ...props.value, baseUrl: e.currentTarget.value })}
          />
        </div>

        <div class="flex flex-col gap-1.5">
          <label class="text-xs font-semibold text-[var(--text-primary,#111827)]">模型名称 (Model)</label>
          <Show
            when={modelOptions().length > 0 && currentProviderKey() !== 'custom'}
            fallback={
              <Input
                size="sm"
                placeholder="输入模型标识符 (如 deepseek-chat)"
                value={props.value.model || ''}
                disabled={props.disabled}
                onInput={(e) => props.onChange({ ...props.value, model: e.currentTarget.value })}
              />
            }
          >
            <Select
              options={modelOptions()}
              value={props.value.model}
              onChange={(val) => props.onChange({ ...props.value, model: val })}
              placeholder="选择预设推荐模型"
              size="sm"
              disabled={props.disabled}
            />
          </Show>
        </div>
      </div>

      {/* 4. 测试连接动作条 */}
      <div class="flex items-center gap-2.5 pt-1">
        <Button
          size="sm"
          variant="secondary"
          class="h-7 text-xs flex items-center gap-1.5"
          loading={testing()}
          disabled={props.disabled}
          onClick={handleTestConnection}
        >
          <span class="i-carbon-plug text-xs text-[var(--brand)]" />
          <span>测试模型连接</span>
        </Button>
        <span class="text-[11px] text-[#9CA3AF]">
          向模型端点发送轻量 Ping 请求验证地址与 Key 有效性
        </span>
      </div>

      {/* 5. 测试结果展示（使用生态标准 Alert 组件） */}
      <Show when={testResult()}>
        <Alert
          type={testResult()!.ok ? 'success' : 'error'}
          message={testResult()!.ok ? 'AI 服务连接测试成功' : 'AI 服务连接测试失败'}
          description={testResult()!.message}
          closable
          onClose={() => setTestResult(null)}
        />
      </Show>
    </div>
  );
}
