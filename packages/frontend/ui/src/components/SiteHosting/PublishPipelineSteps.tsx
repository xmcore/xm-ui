import { createSignal, Show } from 'solid-js';
import { Button } from '../Button';
import { TerminalLogViewer } from '../ForgeSuite/TerminalLogViewer';
import { Steps } from '../Steps';
import { Tag } from '../Tag';

export type PublishStepStatus = 'pending' | 'running' | 'success' | 'error';

export interface PublishPipelineStep {
  key: string;
  title: string;
  description?: string;
  status: PublishStepStatus;
}

export interface PublishPipelineStepsProps {
  steps: PublishPipelineStep[];
  logs?: string[];
  defaultLogsOpen?: boolean;
  class?: string;
}

function mapStepStatus(status: PublishStepStatus): 'wait' | 'process' | 'finish' | 'error' {
  if (status === 'running') return 'process';
  if (status === 'success') return 'finish';
  if (status === 'error') return 'error';
  return 'wait';
}

export function PublishPipelineSteps(props: PublishPipelineStepsProps) {
  const [logsOpen, setLogsOpen] = createSignal(props.defaultLogsOpen ?? false);

  const currentIndex = () => {
    const idx = props.steps.findIndex((s) => s.status === 'running' || s.status === 'error');
    if (idx >= 0) return idx;
    const finished = props.steps.filter((s) => s.status === 'success').length;
    return Math.max(0, finished - 1);
  };

  const overallTag = () => {
    if (props.steps.some((s) => s.status === 'error')) return { label: '流水线异常', type: 'danger' as const };
    if (props.steps.some((s) => s.status === 'running')) return { label: '执行中', type: 'brand' as const };
    if (props.steps.length > 0 && props.steps.every((s) => s.status === 'success')) {
      return { label: '已完成', type: 'success' as const };
    }
    return { label: '待启动', type: 'default' as const };
  };

  return (
    <div class={['rounded-xl border border-gray-200 bg-white p-4 space-y-3', props.class]}>
      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center gap-2">
          <span class="i-carbon-flow-stream text-base text-[var(--brand)]" />
          <span class="text-sm font-semibold text-gray-900">站点发布流水线</span>
          <Tag type={overallTag().type} size="sm">{overallTag().label}</Tag>
        </div>
        <Show when={(props.logs?.length ?? 0) > 0}>
          <Button
            size="sm"
            variant="ghost"
            icon={logsOpen() ? 'i-carbon-chevron-up' : 'i-carbon-terminal'}
            onClick={() => setLogsOpen((v) => !v)}
          >
            {logsOpen() ? '收起日志' : `查看日志 (${props.logs?.length ?? 0})`}
          </Button>
        </Show>
      </div>

      <Steps
        current={currentIndex()}
        items={props.steps.map((s) => ({
          title: s.title,
          description: s.description,
          status: mapStepStatus(s.status),
        }))}
      />

      <Show when={logsOpen() && (props.logs?.length ?? 0) > 0}>
        <TerminalLogViewer
          lines={props.logs ?? []}
          showToolbar={false}
          height="192px"
        />
      </Show>
    </div>
  );
}
