import { Show, Portal, JSX, createMemo } from '../utils/solidCompat';
import { Dialog } from './Dialog';
import { Button } from './Button';
import { Progress } from './Progress';

export interface UploadDragOverlayProps {
  target?: HTMLElement;
  isDragging: boolean;
  isUploading: boolean;
  showDragOverlay?: boolean;
  dragOverlayTitle?: string;
  dragOverlaySubtitle?: string;
  stage?: 'scanning' | 'uploading' | 'parsing' | 'done';
  uploadingTitle?: string;
  uploadingText?: string;
  current?: number;
  total?: number;
  percent?: number;
  completedCount?: number;
  skippedCount?: number;
  failedCount?: number;
  recentMessage?: string;
  onCancel?: () => void;
}

export function UploadDragOverlay(props: UploadDragOverlayProps): JSX.Element {
  const currentStage = () => props.stage || 'uploading';

  const calculatedPercent = createMemo(() => {
    if (typeof props.percent === 'number' && props.percent > 0) return props.percent;
    if (props.total && props.total > 0 && props.current !== undefined) {
      return Math.min(100, Math.round((props.current / props.total) * 100));
    }
    return 0;
  });

  const dialogTitle = () => {
    if (props.uploadingTitle) return props.uploadingTitle;
    if (currentStage() === 'scanning') return '正在扫描本地文件目录';
    if (currentStage() === 'uploading') return '正在上传文件至云端存储';
    if (currentStage() === 'parsing') return '正在解析并录入行业知识库';
    if (currentStage() === 'done') return '知识库文档处理完成';
    return '正在处理知识库文档';
  };

  const dialogDescription = () => {
    if (currentStage() === 'scanning') return '第 1/3 步：递归展开文件夹并解包有效知识库文档';
    if (currentStage() === 'uploading') return '第 2/3 步：将解包文件安全同步至云端存储';
    if (currentStage() === 'parsing') return '第 3/3 步：AI 文档提取、切片图同步与向量索引';
    if (currentStage() === 'done') return '全部文档已完成解析并自动保存生效';
    return '知识库文档导入流水线正在运行中...';
  };

  const activeActionLabel = () => {
    if (currentStage() === 'scanning') return '当前扫描目录 / 文件';
    if (currentStage() === 'uploading') return '正在上传文档';
    if (currentStage() === 'parsing') return '正在智能解析';
    return '当前处理项目';
  };

  return (
    <>
      {/* 外部全弹窗容器拖拽吸附悬浮遮罩 (仅在鼠标拖拽悬浮时触发) */}
      <Show when={Boolean(props.target && props.isDragging && (props.showDragOverlay ?? true))}>
        <Portal mount={props.target!}>
          <div class="absolute inset-0 z-50 flex flex-col items-center justify-center bg-[rgba(255,255,255,0.96)] backdrop-blur-md border-4 border-dashed border-[var(--product-brand)] m-2 rounded-2xl pointer-events-none animate-fade-in select-none">
            <div class="flex flex-col items-center justify-center p-8 text-center max-w-lg">
              <div class="w-18 h-18 rounded-2xl bg-[var(--brand-10)] text-brand flex items-center justify-center mb-4 shadow-sm border border-[rgba(var(--brand-rgb),0.2)] animate-bounce">
                <span class="i-carbon-cloud-upload text-5xl text-brand" />
              </div>
              <h3 class="text-xl font-bold text-[var(--text-primary)] mb-2">
                {props.dragOverlayTitle || '释放鼠标，立即批量导入知识库'}
              </h3>
              <p class="text-sm text-[var(--text-secondary)] leading-relaxed">
                {props.dragOverlaySubtitle || '支持文档（txt, md, docx, pdf, xlsx, pptx）、图片及 ZIP 压缩包，支持直接拖入文件夹自动递归展开'}
              </p>
            </div>
          </div>
        </Portal>
      </Show>

      {/* 统一生态三段式弹窗：严格采用产品品牌主题色，展示流水线各阶段状态、实时进度与内嵌状态流 */}
      <Dialog
        open={Boolean(props.isUploading)}
        onClose={() => props.onCancel?.()}
        closable={Boolean(props.onCancel)}
        maskClosable={false}
        width="34rem"
        size="md"
        title={
          <div class="flex items-center gap-2">
            <span class="i-carbon-ibm-data-product-exchange text-brand text-lg" />
            <span>{dialogTitle()}</span>
          </div>
        }
        description={dialogDescription()}
        footer={
          <div class="w-full flex items-center justify-between">
            <span class="text-xs text-[var(--text-muted)] flex items-center gap-1.5">
              <span class="i-carbon-shield-check text-brand text-sm" />
              <span>已处理完成的文件将自动保存生效</span>
            </span>
            <Show when={props.onCancel}>
              <Button
                variant="secondary"
                size="sm"
                icon="i-carbon-close text-xs"
                onClick={() => props.onCancel?.()}
              >
                取消并退出
              </Button>
            </Show>
          </div>
        }
      >
        <div class="flex flex-col gap-3 py-1 select-none">
          {/* 1. 三段流水线步骤指示栏 (100% 严格对齐品牌主题色) */}
          <div class="flex items-center justify-between px-3 py-2 bg-[var(--bg-deep)] rounded-xl border border-[var(--border-subtle)] text-xs">
            {/* 步骤 1 */}
            <div class={`flex items-center gap-1.5 font-medium ${
              currentStage() === 'scanning'
                ? 'text-brand font-bold'
                : 'text-[var(--text-secondary)]'
            }`}>
              <Show
                when={currentStage() === 'scanning'}
                fallback={<span class="i-carbon-checkmark-filled text-brand text-sm" />}
              >
                <span class="i-carbon-progress-bar-round animate-spin text-brand text-sm" />
              </Show>
              <span>1. 扫描解包</span>
            </div>

            <span class="i-carbon-chevron-right text-[var(--text-muted)] text-[10px]" />

            {/* 步骤 2 */}
            <div class={`flex items-center gap-1.5 font-medium ${
              currentStage() === 'uploading'
                ? 'text-brand font-bold'
                : (currentStage() === 'parsing' || currentStage() === 'done')
                  ? 'text-[var(--text-secondary)]'
                  : 'text-[var(--text-muted)] opacity-60'
            }`}>
              <Show
                when={currentStage() === 'uploading'}
                fallback={
                  (currentStage() === 'parsing' || currentStage() === 'done')
                    ? <span class="i-carbon-checkmark-filled text-brand text-sm" />
                    : <span class="i-carbon-dot-mark text-xs" />
                }
              >
                <span class="i-carbon-progress-bar-round animate-spin text-brand text-sm" />
              </Show>
              <span>2. 云端上传</span>
            </div>

            <span class="i-carbon-chevron-right text-[var(--text-muted)] text-[10px]" />

            {/* 步骤 3 */}
            <div class={`flex items-center gap-1.5 font-medium ${
              currentStage() === 'parsing' || currentStage() === 'done'
                ? 'text-brand font-bold'
                : 'text-[var(--text-muted)] opacity-60'
            }`}>
              <Show
                when={currentStage() === 'parsing'}
                fallback={
                  currentStage() === 'done'
                    ? <span class="i-carbon-checkmark-filled text-brand text-sm" />
                    : <span class="i-carbon-dot-mark text-xs" />
                }
              >
                <span class="i-carbon-progress-bar-round animate-spin text-brand text-sm" />
              </Show>
              <span>3. AI提取索引</span>
            </div>
          </div>

          {/* 2. 当前正在处理的项目/文件名 */}
          <div class="w-full px-3.5 py-2.5 bg-[var(--bg-card)] rounded-xl border border-[var(--border-subtle)] flex flex-col gap-1 text-left">
            <div class="flex items-center justify-between text-xs">
              <span class="text-[var(--text-secondary)] font-medium flex items-center gap-1.5">
                <span class="i-carbon-document text-brand" />
                <span>{activeActionLabel()}</span>
              </span>
              <Show when={props.total && props.total > 0}>
                <span class="font-mono text-brand font-bold bg-[var(--brand-10)] px-2 py-0.5 rounded-md text-[11px]">
                  {props.current || 1} / {props.total} ({calculatedPercent()}%)
                </span>
              </Show>
            </div>
            <p class="text-xs font-mono text-[var(--text-primary)] truncate font-semibold select-all" title={props.uploadingText}>
              {props.uploadingText || '准备中...'}
            </p>
          </div>

          {/* 3. 动态进度条 (默认状态自动采用产品主题色 var(--product-brand)) */}
          <div class="w-full">
            <Progress
              percent={calculatedPercent()}
              size="sm"
              status="normal"
            />
          </div>

          {/* 4. 4格指标统计看板 (严格采用产品主题色与令牌类) */}
          <div class="grid grid-cols-4 gap-2 text-center">
            <div class="p-2 rounded-lg bg-[var(--bg-deep)] border border-[var(--border-subtle)]">
              <div class="text-[10px] text-[var(--text-muted)] mb-0.5">总文档</div>
              <div class="text-sm font-bold font-mono text-[var(--text-primary)]">{props.total || '-'}</div>
            </div>
            <div class="p-2 rounded-lg bg-[var(--brand-10)] border border-[rgba(var(--brand-rgb),0.2)]">
              <div class="text-[10px] text-brand font-medium mb-0.5">已处理</div>
              <div class="text-sm font-bold font-mono text-brand">{props.completedCount || 0}</div>
            </div>
            <div class="p-2 rounded-lg bg-[var(--bg-deep)] border border-[var(--border-subtle)]">
              <div class="text-[10px] text-[var(--text-muted)] mb-0.5">智能跳过</div>
              <div class="text-sm font-bold font-mono text-[var(--text-secondary)]">{props.skippedCount || 0}</div>
            </div>
            <div class="p-2 rounded-lg bg-[var(--bg-deep)] border border-[var(--border-subtle)]">
              <div class="text-[10px] text-[var(--text-muted)] mb-0.5">待处理</div>
              <div class="text-sm font-bold font-mono text-[var(--text-muted)]">
                {props.total ? Math.max(0, props.total - (props.current || 0)) : '-'}
              </div>
            </div>
          </div>

          {/* 5. 实时动态状态流水（代替原来弹出的大量 Toast） */}
          <div class="w-full px-3 py-2 bg-[var(--bg-deep)] rounded-xl border border-[var(--border-subtle)] flex items-center gap-2 text-left">
            <span class="i-carbon-activity text-brand text-xs shrink-0 animate-pulse" />
            <span class="text-[11px] font-mono text-[var(--text-secondary)] truncate">
              {props.recentMessage || 'AI 正在自动执行文档切片、图片同步与向量索引...'}
            </span>
          </div>
        </div>
      </Dialog>
    </>
  );
}
