import { Show } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { Switch } from '../Switch';
import { Popover } from '../Popover';
import { InstructionGuide, type InstructionGuideProps } from '../InstructionPopover';

export interface SettingTileProps {
  /** 设置项主标题 */
  title: string | JSX.Element;
  /** 设置项辅助描述 */
  description?: string | JSX.Element;
  /** 左侧可选图标（如 UnoCSS 类名 i-carbon-chat） */
  icon?: string;
  /** 徽标标签（如 "零误判"、"推荐"） */
  badge?: string | JSX.Element;
  /** 指令指南配置（传入后自动在标题右侧渲染生态统一的白色小三角指令提示） */
  instruction?: InstructionGuideProps;
  /** 快捷帮助提示（支持 JSX 或字符串，自动在标题右侧渲染生态统一的 Popover 小三角提示） */
  helpContent?: JSX.Element | string;
  helpTitle?: string | JSX.Element;
  /**
   * 开关快捷受控属性：传入 boolean 时自动渲染标准 Switch，无需手写子元素
   */
  checked?: boolean;
  onChange?: (checked: boolean) => void;
  /** 开关开启二次确认气泡标题 */
  confirmTitle?: string | JSX.Element;
  confirmDescription?: string | JSX.Element;
  /** 开关关闭二次确认气泡标题 */
  confirmCloseTitle?: string | JSX.Element;
  confirmCloseDescription?: string | JSX.Element;
  /** 排版形态：'row' (默认左右横排，适合开关/操作) | 'stack' (上下排版，适合数值输入框) */
  layout?: 'row' | 'stack';
  /** 是否禁用 */
  disabled?: boolean;
  /** 点击卡片的回调（可选，若提供且无 Switch 时卡片显示 hover 指针） */
  onClick?: () => void;
  /** 自定义子组件（右侧控件或下方输入槽） */
  children?: JSX.Element;
  /** 自定义外层 Class */
  class?: string;
}

/**
 * SettingTile — 全星码行空生态统一设置微卡片/网格瓦片零件
 *
 * 适用于多列并排（如 grid-cols-1 md:grid-cols-2）中的独立设置单元。
 * 遵循 SolidJS 2.0 规范与生态浅色白底标准，消除重复手写 class 与样式割裂。
 */
export function SettingTile(props: SettingTileProps): JSX.Element {
  const isStack = () => props.layout === 'stack';
  const hasSwitch = () => props.checked !== undefined;

  return (
    <div
      onClick={() => {
        if (!props.disabled && props.onClick) props.onClick();
      }}
      class={`p-2.5 md:p-3 rounded-xl bg-gray-50 border border-gray-100 transition-colors duration-150 ${
        props.disabled
          ? 'opacity-50 pointer-events-none'
          : props.onClick
          ? 'cursor-pointer hover:border-gray-200'
          : 'hover:border-gray-200'
      } ${
        isStack()
          ? 'flex flex-col justify-between space-y-2'
          : 'flex items-center justify-between gap-3'
      } ${props.class || ''}`}
    >
      {/* 文本信息区 */}
      <div class={`min-w-0 ${isStack() ? 'w-full' : 'flex-1'}`}>
        <div class="flex items-center gap-1.5 min-w-0">
          <Show when={props.icon}>
            <span
              class={`${props.icon} text-sm text-brand shrink-0`}
              style={{ color: 'var(--brand, #07c160)' }}
            />
          </Show>
          <div class="flex items-center gap-1 min-w-0 flex-nowrap">
            <span class="font-bold text-gray-900 text-sm leading-snug truncate">
              {props.title}
            </span>
            <Show when={props.instruction || props.helpContent}>
              <Popover
                trigger="hover"
                placement="top"
                title={props.helpTitle || props.instruction?.title}
                content={
                  props.instruction ? (
                    <InstructionGuide {...props.instruction} />
                  ) : (
                    props.helpContent!
                  )
                }
                popupClass="shadow-xl"
              >
                <span class="i-carbon-information text-[12px] text-gray-400 hover:text-brand cursor-help shrink-0 transition-colors" />
              </Popover>
            </Show>
          </div>
          <Show when={props.badge}>
            <span
              class="text-xs text-brand px-2 py-0.5 rounded font-medium shrink-0 ml-auto"
              style={{
                color: 'var(--brand, #07c160)',
                'background-color': 'rgba(var(--brand-rgb, 7, 193, 96), 0.1)',
              }}
            >
              {props.badge}
            </span>
          </Show>
        </div>
        <Show when={props.description}>
          <p class="text-xs text-gray-500 mt-1 leading-relaxed">
            {props.description}
          </p>
        </Show>
      </div>

      {/* 控件操作区 */}
      <Show
        when={!isStack()}
        fallback={
          <Show when={props.children}>
            <div class="w-full pt-0.5">
              {props.children}
            </div>
          </Show>
        }
      >
        <div class="shrink-0 flex items-center justify-end gap-2 [&_.xm-select-trigger]:!min-w-[7.5rem] [&_input]:!min-w-[4.5rem]">
          <Show
            when={hasSwitch()}
            fallback={props.children}
          >
            <Switch
              checked={props.checked}
              onChange={props.onChange}
              disabled={props.disabled}
              confirmTitle={props.confirmTitle}
              confirmDescription={props.confirmDescription}
              confirmCloseTitle={props.confirmCloseTitle}
              confirmCloseDescription={props.confirmCloseDescription}
            />
          </Show>
        </div>
      </Show>
    </div>
  );
}

export default SettingTile;
