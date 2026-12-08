import { type JSX, Show, For } from '../utils/solidCompat';
import { Popover, type PopoverProps } from './Popover';

export interface InstructionRuleItem {
  /** 规则分类/系列名称，如 "符号加分"、"“冲”系列" */
  label: string;
  /** 徽标/标签色调风格，支持 'brand' | 'emerald' | 'amber' | 'blue' | 'purple' | 'gray' (默认 'brand') */
  color?: 'brand' | 'emerald' | 'amber' | 'blue' | 'purple' | 'gray';
  /** 指令范例列表，如 ['+100', '@秋葵 +500'] */
  examples: string[];
  /** 单项额外说明（可选） */
  desc?: string;
}

export interface InstructionStepItem {
  /** 步骤标题 */
  title: string;
  /** 步骤补充说明（可选） */
  desc?: string;
}

export interface InstructionGuideProps {
  /** 指南主标题，如 "快捷加分指令与口头禅" */
  title?: string | JSX.Element;
  /** 标题前置 UnoCSS 图标类名，如 "i-carbon-add-alt text-brand" */
  icon?: string;
  /** 指令规则列表 */
  items?: InstructionRuleItem[];
  /** 带序号的操作步骤列表（支持纯文本或 { title, desc } 对象） */
  steps?: Array<string | InstructionStepItem>;
  /** 当前高亮的步骤索引（从 0 开始，默认 0） */
  activeStep?: number;
  /** 点击步骤条目回调 */
  onStepClick?: (index: number) => void;
  /** 底部提示说明（如 "私聊发直接认领好友；群聊发需 @提及 或包含人名。金额支持带“点/分/元/块/米”。"） */
  tip?: string | JSX.Element;
  /** 底部提示图标类名，默认为 "i-carbon-idea text-amber-500"（严禁使用 unicode emoji！） */
  tipIcon?: string;
  /** 自定义主体内容插槽（若提供则替换或补充规则列表） */
  children?: JSX.Element;
  /** 自定义类名 */
  class?: string;
}

export interface InstructionPopoverProps extends InstructionGuideProps {
  /** 触发元素，如设置卡片、操作按钮或文字标签 */
  children: JSX.Element;
  /** 触发方式：'hover' | 'click'，默认为 'hover' */
  trigger?: 'hover' | 'click';
  /** 弹出位置：默认为 'top' */
  placement?: PopoverProps['placement'];
  /** 是否展示小三角箭头，默认 true */
  showArrow?: boolean;
  /** 弹窗自定义类名 */
  popupClass?: string;
  /** 弹窗最大宽度，默认为 'max-w-[320px]' */
  maxWidth?: string;
  /** 外层包装容器类名 */
  class?: string;
}

/**
 * InstructionGuide — 生态标准指令/规则指南呈现面板
 *
 * 统一采用生态白底主题标准与 UnoCSS Carbon 矢量图标规范（严禁 Unicode Emoji 表情符号）。
 * 适用于加减调账暗号、快捷命令列表、快捷键提示及语法帮助场景。
 */
export function InstructionGuide(props: InstructionGuideProps): JSX.Element {
  const getLabelColorClass = (color?: string) => {
    switch (color) {
      case 'amber':
        return 'text-amber-600 font-semibold';
      case 'blue':
        return 'text-blue-600 font-semibold';
      case 'purple':
        return 'text-purple-600 font-semibold';
      case 'gray':
        return 'text-gray-700 font-semibold';
      case 'emerald':
        return 'text-emerald-600 font-semibold';
      case 'brand':
      default:
        return 'text-brand font-semibold';
    }
  };

  return (
    <div class={`space-y-2 text-left select-text ${props.class || ''}`}>
      {/* 标题栏 */}
      <Show when={props.title}>
        <div class="font-bold text-xs text-gray-900 flex items-center gap-1.5 pb-1.5 border-b border-gray-100">
          <Show when={props.icon}>
            <span class={`${props.icon} shrink-0 text-sm`} />
          </Show>
          <span>{props.title}</span>
        </div>
      </Show>

      {/* 带序号步骤指引列表 */}
      <Show when={props.steps && props.steps.length > 0}>
        <div class="space-y-1.5 py-0.5">
          <For keyed={false} each={props.steps}>
            {(rawStep, idx) => {
              const stepObj = (): InstructionStepItem =>
                typeof rawStep() === 'string' ? { title: rawStep() as string } : (rawStep() as InstructionStepItem);
              const isActive = () => (props.activeStep ?? 0) === idx;
              const isDone = () => (props.activeStep ?? 0) > idx;
              return (
                <div
                  onClick={() => props.onStepClick?.(idx)}
                  class={[
                    'flex items-start gap-2 px-2.5 py-1.5 rounded-lg border text-[11px] transition-colors',
                    props.onStepClick ? 'cursor-pointer' : '',
                    isActive()
                      ? 'bg-[var(--brand-10)] border-[rgba(var(--brand-rgb),0.3)] text-[var(--text-primary)]'
                      : 'bg-[#f9fafb] border-gray-100 text-gray-700 hover:border-gray-200',
                  ].filter(Boolean).join(' ')}
                >
                  <span
                    class={[
                      'w-4 h-4 rounded-full text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5',
                      isActive()
                        ? 'bg-[var(--brand)] text-white'
                        : isDone()
                          ? 'bg-[var(--brand-20)] text-[var(--brand)]'
                          : 'bg-gray-200 text-gray-600',
                    ].join(' ')}
                  >
                    {idx + 1}
                  </span>
                  <div class="min-w-0 flex-1 leading-snug">
                    <div class={isActive() ? 'font-semibold text-[var(--brand)]' : 'font-medium text-gray-800'}>
                      {stepObj().title}
                    </div>
                    <Show when={stepObj().desc}>
                      <div class="text-[10px] text-gray-500 mt-0.5">{stepObj().desc}</div>
                    </Show>
                  </div>
                </div>
              );
            }}
          </For>
        </div>
      </Show>

      {/* 规则条目列表 */}
      <Show when={props.items && props.items.length > 0}>
        <div class="space-y-1.5 py-0.5 text-[11px] leading-relaxed">
          <For keyed={false} each={props.items}>
            {(item) => (
              <div class="flex items-start gap-1.5 flex-wrap">
                <span class="text-gray-400 select-none">•</span>
                <span class={getLabelColorClass(item().color)}>{item().label}:</span>
                <div class="inline-flex items-center gap-1 flex-wrap">
                  <For keyed={false} each={item().examples}>
                    {(example) => (
                      <code class="bg-gray-100 text-gray-800 px-1.5 py-0.5 rounded text-[10px] font-mono border border-gray-200 select-all">
                        {example()}
                      </code>
                    )}
                  </For>
                </div>
                <Show when={item().desc}>
                  <span class="text-gray-400 text-[10px] ml-1">{item().desc}</span>
                </Show>
              </div>
            )}
          </For>
        </div>
      </Show>

      {/* 自定义插槽内容 */}
      <Show when={props.children}>{props.children}</Show>

      {/* 底部提示说明（严禁 Emoji 表情符号，采用 Carbon 矢量图标） */}
      <Show when={props.tip}>
        <div class="mt-2 pt-1.5 border-t border-gray-100 text-[11px] leading-relaxed flex items-start gap-1.5 bg-gray-50 rounded-lg p-2 text-gray-600">
          <span
            class={`${props.tipIcon || 'i-carbon-idea text-amber-500'} shrink-0 text-xs mt-0.5`}
          />
          <div class="flex-1 leading-normal">{props.tip}</div>
        </div>
      </Show>
    </div>
  );
}

/**
 * InstructionPopover — 生态统一白底带小三角指令悬浮指南零件
 *
 * 包装 Popover + InstructionGuide，提供开箱即用的 hover/click 语法说明气泡。
 * 白底、小三角箭头、高对比度黑灰字、零 Unicode Emoji 违规，全生态标准复用。
 */
export function InstructionPopover(props: InstructionPopoverProps): JSX.Element {
  return (
    <Popover
      trigger={props.trigger ?? 'hover'}
      placement={props.placement ?? 'top'}
      showArrow={props.showArrow !== false}
      maxWidth={props.maxWidth || 'max-w-[320px]'}
      class={props.class}
      popupClass={`shadow-xl ${props.popupClass || ''}`}
      content={
        <InstructionGuide
          title={props.title}
          icon={props.icon}
          items={props.items}
          steps={props.steps}
          activeStep={props.activeStep}
          onStepClick={props.onStepClick}
          tip={props.tip}
          tipIcon={props.tipIcon}
        >
          {props.children && !Array.isArray(props.items) ? undefined : undefined}
        </InstructionGuide>
      }
    >
      {props.children}
    </Popover>
  );
}

export default InstructionPopover;
