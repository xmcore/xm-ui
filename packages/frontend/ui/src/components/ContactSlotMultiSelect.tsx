import { Show, For, type Component } from '../utils/solidCompat';
import { ContactSlotSelect } from './ContactSlotSelect';
import { Button } from './Button';
import { IconButton } from './IconButton';
import { Tag } from './Tag';

export interface ContactSlotItem {
  id?: string;
  name: string;
  displayName?: string;
  wxid?: string;
  avatarUrl?: string;
  isGroup?: boolean;
  memberCount?: number;
}

export interface ContactSlotMultiSelectProps {
  /** 已选项目列表（支持纯文本名称数组或完整 ContactSlotItem 对象数组） */
  items: (string | ContactSlotItem)[];
  /** 模式：'friend' | 'group' | 'all' (默认 'all') */
  mode?: 'friend' | 'group' | 'all';
  /** 空态主提示文案 */
  placeholder?: string;
  /** 空态副提示文案 */
  description?: string;
  /** 挑选按钮文案 (默认“挑选”) */
  pickText?: string;
  /** 是否禁用 */
  disabled?: boolean;
  /** 容器额外样式类 */
  class?: string;
  /** 点击卡槽、“更换”或“增减目标”时触发外部弹窗挑选 */
  onPick?: () => void;
  /** 单独移除某一项的回调 */
  onRemove?: (item: ContactSlotItem, index: number) => void;
  /** 清空全部已选项的回调 */
  onClear?: () => void;
}

/**
 * ContactSlotMultiSelect — 微信端点 / 好友 / 群聊多选占位卡槽组件 (生态级基准零件)
 *
 * 提级至 @xmcore/ui 核心组件包，供全生态所有客户端与中台产品通用：
 * 1. 默认展示精致空占位卡槽，引导用户通过通讯录大弹窗挑选；
 * 2. 单选场景自动呈现 ContactSlotSelect 标准卡槽；
 * 3. 多选场景呈现高密度卡片看板，支持单独快速移除与批量清空；
 * 4. 严格遵循 SolidJS 2.0 纯净浅色基调与 brand 变量规范，单文件严格死锁 ≤ 300 行。
 */
export const ContactSlotMultiSelect: Component<ContactSlotMultiSelectProps> = (props) => {
  const mode = () => props.mode || 'all';

  const normalizedItems = (): ContactSlotItem[] => {
    const raw = props.items || [];
    return raw.map((it) => {
      if (typeof it === 'string') {
        const trimmed = it.trim();
        const isGroup = mode() === 'group' || trimmed.includes('[群]') || trimmed.endsWith('@chatroom');
        return {
          id: trimmed,
          name: trimmed,
          displayName: trimmed,
          wxid: trimmed,
          isGroup,
          avatarUrl: '',
        };
      }
      return {
        ...it,
        displayName: it.displayName || it.name,
        isGroup: typeof it.isGroup === 'boolean' ? it.isGroup : (mode() === 'group' || it.wxid?.endsWith('@chatroom')),
      };
    });
  };

  return (
    <div class={`relative w-full ${props.class || ''}`}>
      {/* 状态 1：空选，统一收敛复用 ContactSlotSelect 标准卡槽（保证 100% 像素级一致） */}
      <Show when={normalizedItems().length === 0}>
        <ContactSlotSelect
          mode={mode()}
          placeholder={props.placeholder}
          description={props.description}
          pickText={props.pickText}
          disabled={props.disabled}
          onPick={() => !props.disabled && props.onPick?.()}
        />
      </Show>

      {/* 状态 2：单个目标，展示标准 ContactSlotSelect 卡槽（与生态单选场景 100% 对齐，杜绝多余文本与增选按钮） */}
      <Show when={normalizedItems().length === 1}>
        {() => {
          const single = normalizedItems()[0];
          return (
            <ContactSlotSelect
              valueName={single.displayName || single.name}
              valueWxid={single.wxid}
              avatarUrl={single.avatarUrl}
              isGroup={single.isGroup}
              memberCount={single.memberCount}
              mode={mode()}
              disabled={props.disabled}
              onPick={() => !props.disabled && props.onPick?.()}
              onClear={() => props.onClear?.()}
            />
          );
        }}
      </Show>

      {/* 状态 3：多个目标，展示多选看板列表 */}
      <Show when={normalizedItems().length > 1}>
        <div class="border border-gray-200 bg-[#ffffff] rounded-xl p-3 space-y-2.5 shadow-2xs">
          <div class="flex items-center justify-between border-b border-gray-100 pb-2">
            <div class="flex items-center gap-1.5">
              <span class="font-bold text-gray-900 text-xs">
                已选 {normalizedItems().length} 个目标
              </span>
              <span class="text-[10px] text-gray-400">(限定生效)</span>
            </div>
            <div class="flex items-center gap-1">
              <Button
                size="xs"
                variant="outline"
                class="text-[11px] h-6.5 px-2"
                onClick={() => !props.disabled && props.onPick?.()}
                disabled={props.disabled}
              >
                <span class="i-carbon-user-multiple mr-1 text-xs" />
                增减目标
              </Button>
              <Button
                size="xs"
                variant="ghost"
                class="text-[11px] h-6.5 px-1.5 text-gray-400 hover:text-red-500"
                onClick={() => props.onClear?.()}
                disabled={props.disabled}
              >
                清空全部
              </Button>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-52 overflow-y-auto pr-1">
            <For keyed={false} each={normalizedItems()}>
              {(item, idx) => (
                <div class="flex items-center justify-between p-1.5 px-2.5 bg-[#f9fafb] border border-gray-200 rounded-lg text-xs hover:border-gray-300 transition-colors min-w-0">
                  <div class="flex items-center gap-2 min-w-0 flex-1 mr-1">
                    <div class="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center shrink-0 overflow-hidden font-bold text-[10px] text-white">
                      <Show
                        when={item().avatarUrl}
                        fallback={
                          <div class={`w-full h-full flex items-center justify-center ${item().isGroup ? 'bg-purple-600' : 'bg-emerald-600'}`}>
                            <span class={`text-[11px] ${item().isGroup ? 'i-carbon-group' : 'i-carbon-user'}`} />
                          </div>
                        }
                      >
                        <img src={item().avatarUrl} alt="" class="w-full h-full object-cover" />
                      </Show>
                    </div>
                    <span class="truncate font-medium text-gray-800" title={item().displayName || item().name}>
                      {item().displayName || item().name}
                    </span>
                    <Tag size="sm" variant="soft" color={item().isGroup ? 'blue' : 'emerald'}>
                      {item().isGroup ? '群聊' : '好友'}
                    </Tag>
                  </div>

                  <IconButton
                    size="xs"
                    variant="ghost"
                    title="移除此项"
                    class="text-gray-400 hover:text-red-500 shrink-0"
                    onClick={() => props.onRemove?.(item, idx)}
                    disabled={props.disabled}
                    icon="i-carbon-close"
                  />
                </div>
              )}
            </For>
          </div>
        </div>
      </Show>
    </div>
  );
};

export default ContactSlotMultiSelect;
