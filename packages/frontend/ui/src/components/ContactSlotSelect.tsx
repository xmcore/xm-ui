import { Show, type Component } from '../utils/solidCompat';
import { Button } from './Button';

export interface ContactSlotSelectProps {
  /** 已选主体名称（群名、好友备注或昵称） */
  valueName?: string;
  /** 已选主体微信号 / 群 ID (xxx@chatroom) */
  valueWxid?: string;
  /** 头像 URL */
  avatarUrl?: string;
  /** 是否为群聊 */
  isGroup?: boolean;
  /** 群成员数量（若为群聊时可选） */
  memberCount?: number;
  /** 模式：'friend' | 'group' | 'all' (默认 'all') */
  mode?: 'friend' | 'group' | 'all';
  /** 空态主提示文案 */
  placeholder?: string;
  /** 空态副提示文案 */
  description?: string;
  /** 挑选按钮文案（默认“挑选”） */
  pickText?: string;
  /** 徽标文字（若不传：群聊默认显示“群聊”，个人可选） */
  tagText?: string;
  /** 是否禁用 */
  disabled?: boolean;
  /** 容器额外样式类 */
  class?: string;
  /** 点击卡槽或“更换”时触发挑选 */
  onPick?: () => void;
  /** 点击清除按钮时触发清空 */
  onClear?: () => void;
}

/**
 * ContactSlotSelect — 微信端点 / 好友 / 群聊标准卡槽选择组件 (生态级基准零件)
 *
 * 淘汰下拉展开长浮层与输入框割裂按钮，统一为星码行空标杆「单选占位卡槽」：
 * 1. 空态：精致虚线占位卡槽，区分好友/群聊图标，点击即可触发通讯录大弹窗；
 * 2. 选中态：圆润真实头像 + 昵称备注 + 群聊/好友微标 + 更换与清空快捷操作；
 * 3. 严格遵循 SolidJS 2.0 纯净浅色基调与 brand 变量规范。
 */
export const ContactSlotSelect: Component<ContactSlotSelectProps> = (props) => {
  const isGroup = () => {
    if (typeof props.isGroup === 'boolean') return props.isGroup;
    if (props.mode === 'group') return true;
    if (props.mode === 'friend') return false;
    const wxid = props.valueWxid || '';
    const name = props.valueName || '';
    return wxid.endsWith('@chatroom') || name.includes('[群]');
  };

  const hasSelected = () => {
    return Boolean(props.valueName?.trim() || props.valueWxid?.trim());
  };

  const displayName = () => {
    return props.valueName?.trim() || props.valueWxid?.trim() || '已选对象';
  };

  const defaultEmptyText = () => {
    if (props.placeholder) return props.placeholder;
    if (props.mode === 'group') return '挑选微信群聊';
    if (props.mode === 'friend') return '挑选微信好友';
    return '挑选好友或群聊';
  };

  const defaultEmptyDesc = () => {
    if (props.description) return props.description;
    return '点击从通讯录挑选';
  };

  const tagLabel = () => {
    if (props.tagText) return props.tagText;
    return isGroup() ? '群聊' : '';
  };

  return (
    <div class={`relative w-full ${props.class || ''}`}>
      <Show
        when={hasSelected()}
        fallback={
          /* 空态：标准虚线头像与文本卡槽，点击直接进入通讯录挑选 */
          <div
            class={`group flex items-center justify-between gap-3 px-3 py-2 rounded-lg border border-dashed border-gray-300 hover:border-[var(--brand)] bg-[#f9fafb] hover:bg-[rgba(var(--brand-rgb),0.04)] cursor-pointer transition-all duration-150 select-none ${
              props.disabled ? 'opacity-50 cursor-not-allowed pointer-events-none' : ''
            }`}
            onClick={() => !props.disabled && props.onPick?.()}
            title={defaultEmptyText()}
          >
            <div class="flex items-center gap-2.5 min-w-0 flex-1">
              <div class="w-8 h-8 rounded-full border border-dashed border-gray-300 bg-[#ffffff] flex items-center justify-center text-gray-400 group-hover:text-[var(--brand)] group-hover:border-[var(--brand)] transition-colors shrink-0">
                <Show
                  when={props.mode === 'group'}
                  fallback={
                    <Show
                      when={props.mode === 'friend'}
                      fallback={<div class="i-carbon-user-avatar-filled-alt text-base" />}
                    >
                      <div class="i-carbon-user text-base" />
                    </Show>
                  }
                >
                  <div class="i-carbon-group-presentation text-base" />
                </Show>
              </div>
              <div class="flex flex-col min-w-0">
                <span class="text-xs font-medium text-gray-700 group-hover:text-[var(--brand)] truncate">
                  {defaultEmptyText()}
                </span>
                <span class="text-[10px] text-gray-400 truncate">
                  {defaultEmptyDesc()}
                </span>
              </div>
            </div>
            <div class="shrink-0 flex items-center gap-1 text-[var(--brand)] text-xs font-medium opacity-85 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all">
              <span>{props.pickText || '挑选'}</span>
              <div class="i-carbon-chevron-right text-xs" />
            </div>
          </div>
        }
      >
        {/* 选中态：高清头像/徽标 + 名称 + 识别微标 + 更换/清除 */}
        <div
          class={`group flex items-center justify-between gap-2.5 px-3 py-2 rounded-lg border border-gray-200 hover:border-gray-300 bg-[#ffffff] shadow-2xs transition-all ${
            props.disabled ? 'opacity-60 cursor-not-allowed' : ''
          }`}
        >
          {/* 点击主体区域支持快捷更换 */}
          <div
            class="flex items-center gap-2.5 min-w-0 flex-1 cursor-pointer select-none"
            onClick={() => !props.disabled && props.onPick?.()}
            title="点击更换为其他好友或群聊"
          >
            <div class="relative w-8 h-8 rounded-full overflow-hidden shrink-0 bg-gray-100 flex items-center justify-center font-bold text-xs text-white shadow-2xs select-none">
              <Show
                when={props.avatarUrl}
                fallback={
                  <div class={`w-full h-full flex items-center justify-center ${isGroup() ? 'bg-purple-600' : 'bg-emerald-600'}`}>
                    <Show
                      when={isGroup()}
                      fallback={<div class="i-carbon-user text-base" />}
                    >
                      <div class="i-carbon-group-presentation text-base" />
                    </Show>
                  </div>
                }
              >
                <img src={props.avatarUrl} class="w-full h-full object-cover" />
              </Show>
              <Show when={isGroup()}>
                <span class="absolute bottom-0 right-0 w-3 h-3 bg-purple-600 rounded-full border border-white flex items-center justify-center text-[7px] text-white">
                  群
                </span>
              </Show>
            </div>

            <div class="flex flex-col min-w-0 flex-1">
              <div class="flex items-center gap-1.5 min-w-0">
                <span class="text-xs font-semibold text-gray-900 truncate">
                  {displayName()}
                </span>
                <Show when={tagLabel()}>
                  <span class={`px-1 py-0.2 rounded text-[9px] shrink-0 border font-normal ${
                    isGroup()
                      ? 'bg-purple-50 text-purple-600 border-purple-100'
                      : 'bg-emerald-50 text-emerald-600 border-emerald-100'
                  }`}>
                    {tagLabel()}
                  </span>
                </Show>
                <Show when={props.memberCount && isGroup()}>
                  <span class="px-1 py-0.2 rounded text-[9px] bg-gray-100 text-gray-600 shrink-0 font-normal">
                    {props.memberCount}人
                  </span>
                </Show>
              </div>
              <Show
                when={props.valueWxid}
                fallback={<span class="text-[10px] text-gray-400 font-mono">自定义端点</span>}
              >
                <span class="text-[10px] text-gray-400 font-mono truncate">
                  {props.valueWxid}
                </span>
              </Show>
            </div>
          </div>

          {/* 操作动作按钮：更换与清除 */}
          <div class="flex items-center gap-1 shrink-0">
            <Button
              type="button"
              variant="ghost"
              size="xs"
              icon="i-carbon-renew"
              onClick={() => props.onPick?.()}
              disabled={props.disabled}
              title="重新选择"
              class="text-xs text-[var(--brand)] hover:bg-[var(--brand-10)] px-2 py-1"
            >
              更换
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="xs"
              icon="i-carbon-close"
              onClick={(e: MouseEvent) => {
                e.stopPropagation();
                props.onClear?.();
              }}
              disabled={props.disabled}
              title="清空已选项"
              class="text-xs text-gray-400 hover:text-red-500 hover:bg-red-50 px-1.5 py-1"
            />
          </div>
        </div>
      </Show>
    </div>
  );
};

export default ContactSlotSelect;
