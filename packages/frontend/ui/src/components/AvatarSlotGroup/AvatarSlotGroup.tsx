import { createMemo, Show, type Component } from '../../utils/solidCompat';
import { buildLocalWechatAvatarApiPath, resolveLocalWechatAvatarDisplayUrl } from '../../utils/localWechatAvatarUrl';
import { AvatarGroup, type AvatarGroupItem } from '../AvatarGroup';
import { Tooltip } from '../Tooltip';
import type { AvatarSlotGroupProps, AvatarSlotGroupItem } from './types';

/**
 * AvatarSlotGroup — 头像组选择卡槽与胶囊零件 (生态级基准零件)
 *
 * 淘汰生硬的“更换”与“解绑”文字按钮，提供大厂级一体化头像胶囊交互：
 * 1. 空态：精致微型虚线/浅色胶囊，点击直接唤起联系人/席位选择弹窗；
 * 2. 选中态：圆润头像叠层 + 悬浮高亮微交互，点击任意位置直接进入弹窗管理更换；
 * 3. 严格遵循 SolidJS 2.0 纯净浅色基调与 brand 令牌规范，单文件严格死锁 ≤ 300 行。
 */
export const AvatarSlotGroup: Component<AvatarSlotGroupProps> = (props) => {
  // 解析出规范化成员列表
  const resolvedList = createMemo<AvatarSlotGroupItem[]>(() => {
    if (props.items && props.items.length > 0) {
      return props.items.filter(it => it.id || it.wxid || it.name);
    }
    const rawWxids = Array.isArray(props.wxids)
      ? props.wxids
      : (props.wxids || '').split(',').map(s => s.trim()).filter(Boolean);
    const rawNames = Array.isArray(props.names)
      ? props.names
      : (props.names || '').split(',').map(s => s.trim()).filter(Boolean);

    const len = Math.max(rawWxids.length, rawNames.length);
    const list: AvatarSlotGroupItem[] = [];
    for (let i = 0; i < len; i++) {
      const wxid = rawWxids[i] || '';
      const name = rawNames[i] || wxid;
      if (wxid || name) {
        list.push({ id: wxid || name, wxid, name });
      }
    }
    return list;
  });

  const handleTrigger = () => {
    if (props.readOnly || props.disabled) return;
    if (props.onClick) {
      props.onClick();
    } else if (props.onEdit) {
      props.onEdit();
    }
  };

  // 映射至全局 AvatarGroup 契约
  const avatarGroupItems = createMemo<AvatarGroupItem[]>(() => {
    return resolvedList().map((item) => {
      const key = item.wxid || String(item.id || '') || item.name || '';
      let avatarSrc = item.src ? resolveLocalWechatAvatarDisplayUrl(item.src) ?? item.src : '';
      if (!avatarSrc && props.resolveAvatar) {
        avatarSrc = props.resolveAvatar(key, item) || '';
      } else if (!avatarSrc && key) {
        avatarSrc =
          resolveLocalWechatAvatarDisplayUrl(key) ??
          resolveLocalWechatAvatarDisplayUrl(buildLocalWechatAvatarApiPath(key)) ??
          '';
      }
      if (avatarSrc) {
        avatarSrc = resolveLocalWechatAvatarDisplayUrl(avatarSrc) ?? avatarSrc;
      }

      const displayName = item.name || item.wxid || '用户';
      return {
        id: key,
        src: avatarSrc,
        name: displayName,
        tooltip: item.tooltip || displayName,
      };
    });
  });

  const isInteractive = () => !props.readOnly && !props.disabled;

  const targetHeight = createMemo<number>(() => {
    if (typeof props.height === 'number') return props.height;
    if (typeof props.height === 'string') {
      const parsed = parseFloat(props.height);
      if (!isNaN(parsed) && parsed > 0) return parsed;
      if (props.height === 'h-6') return 24;
      if (props.height === 'h-7') return 28;
      if (props.height === 'h-8') return 32;
      if (props.height === 'h-9') return 36;
      if (props.height === 'h-10') return 40;
      if (props.height === 'h-12') return 48;
    }
    if (typeof props.size === 'number') return props.size;
    const s = props.size || 'sm';
    if (s === '2xs') return 20;
    if (s === 'xs') return 24;
    if (s === 'md') return 40;
    if (s === 'lg') return 48;
    return 32; // 默认 'sm' 对齐标准 h-8 (32px) 控件
  });

  const metrics = createMemo(() => {
    const h = targetHeight();
    if (h <= 22) {
      return {
        avatarSize: Math.max(14, h - 4),
        iconSize: 'text-[9px]',
        arrowSize: 'text-[9px]',
        paddingClass: 'pl-[1.5px] pr-1.5 py-0',
        roundedClass: 'rounded-full',
      };
    }
    if (h <= 26) {
      return {
        avatarSize: h - 4,
        iconSize: 'text-[10px]',
        arrowSize: 'text-[10px]',
        paddingClass: 'pl-[1.5px] pr-1.5 py-0',
        roundedClass: 'rounded-full',
      };
    }
    if (h <= 30) {
      // 🌟 标准 h-7 (28px) 与 28~30px 场景：头像 24px，左侧与顶底严格等距贴合，右侧保留微距指示箭头
      return {
        avatarSize: 24,
        iconSize: 'text-xs',
        arrowSize: 'text-[11px]',
        paddingClass: 'pl-[1.5px] pr-2 py-0',
        roundedClass: 'rounded-full',
      };
    }
    if (h <= 36) {
      // 标准 h-8 (32px)
      return {
        avatarSize: 26,
        iconSize: 'text-xs',
        arrowSize: 'text-xs',
        paddingClass: 'pl-[2px] pr-2.5 py-0',
        roundedClass: 'rounded-full',
      };
    }
    if (h <= 42) {
      return {
        avatarSize: 32,
        iconSize: 'text-sm',
        arrowSize: 'text-xs',
        paddingClass: 'pl-[2px] pr-3 py-0',
        roundedClass: 'rounded-full',
      };
    }
    return {
      avatarSize: h - 8,
      iconSize: 'text-base',
      arrowSize: 'text-sm',
      paddingClass: 'pl-[3px] pr-3.5 py-0',
      roundedClass: 'rounded-full',
    };
  });

  const emptyTooltipText = () => {
    if (props.emptyTooltip !== undefined) return props.emptyTooltip;
    return props.tooltip || props.emptyText || (props.readOnly ? '暂未配置' : '点击配置成员');
  };

  const shellClass = () =>
    props.bare
      ? 'inline-flex items-center bg-transparent border border-transparent shadow-none select-none'
      : 'inline-flex items-center bg-[var(--bg-card)] border border-[var(--border-subtle)] transition-all select-none shadow-2xs';

  const shellHover = () =>
    props.bare
      ? isInteractive()
        ? 'cursor-pointer hover:opacity-95 group'
        : 'cursor-default'
      : isInteractive()
        ? 'cursor-pointer hover:border-[var(--brand-20)] hover:bg-[rgba(var(--brand-rgb),0.04)] hover:shadow-xs group'
        : 'cursor-default';

  return (
    <div class={`inline-flex items-center shrink-0 ${props.class || ''}`}>
      <Show
        when={resolvedList().length > 0}
        fallback={
          <Show
            when={props.showEmptyText}
            fallback={
              /* 默认空态：与选中态 100% 结构对齐的纯图标头像占位胶囊，极简干净，无多余文字打扰 */
              <Tooltip content={isInteractive() ? emptyTooltipText() : undefined} theme="light">
                <div
                  onClick={handleTrigger}
                  style={{
                    height: `${targetHeight()}px`,
                    'box-sizing': 'border-box',
                  }}
                  class={[
                    shellClass(),
                    metrics().paddingClass,
                    metrics().roundedClass,
                    shellHover(),
                    { "opacity-60 !cursor-not-allowed": props.disabled }
                  ]}
                >
                  {/* 极简圆形图标头像占位，尺寸与 Avatar 完全对齐 */}
                  <div
                    style={{
                      width: `${metrics().avatarSize}px`,
                      height: `${metrics().avatarSize}px`,
                    }}
                    class={`rounded-full flex items-center justify-center text-[var(--text-muted)] group-hover:text-[var(--brand)] transition-all shrink-0 ${
                      props.bare
                        ? 'border border-[var(--border-subtle)] bg-[var(--bg-panel)] group-hover:border-[var(--brand-20)] group-hover:bg-[rgba(var(--brand-rgb),0.06)]'
                        : 'bg-[var(--bg-panel)] border border-white group-hover:bg-[rgba(var(--brand-rgb),0.08)] shadow-2xs'
                    }`}
                  >
                    <span class={`${props.emptyIcon || 'i-carbon-user'} ${metrics().iconSize}`} />
                  </div>

                  {/* 极简指示小箭头，提示用户点击可进入配置 */}
                  <Show when={isInteractive()}>
                    <div class="ml-1 mr-0.5 text-[var(--text-muted)] group-hover:text-[var(--brand)] transition-colors flex items-center justify-center shrink-0">
                      <div class={`i-carbon-chevron-right ${metrics().arrowSize} opacity-50 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all`} />
                    </div>
                  </Show>
                </div>
              </Tooltip>
            }
          >
            {/* 仅在外部显式指定 showEmptyText 时回退为传统文字胶囊按钮 */}
            <button
              type="button"
              onClick={handleTrigger}
              disabled={!isInteractive()}
              style={{
                height: `${targetHeight()}px`,
                'box-sizing': 'border-box',
              }}
              class={[
                props.readOnly
                  ? "text-[var(--brand)] hover:underline font-medium cursor-pointer border-none bg-transparent p-0 text-xs inline-flex items-center gap-1 select-none"
                  : "px-2.5 rounded-lg text-xs font-bold text-[var(--brand)] bg-[rgba(var(--brand-rgb),0.06)] hover:bg-[rgba(var(--brand-rgb),0.12)] border border-[rgba(var(--brand-rgb),0.2)] transition-all inline-flex items-center gap-1.5 cursor-pointer outline-none shadow-2xs select-none",
                { "opacity-50 !cursor-not-allowed pointer-events-none": props.disabled }
              ]}
            >
              <span class={props.emptyIcon || "i-carbon-user-follow text-xs"} />
              <span>{props.emptyText || (props.readOnly ? '点击去绑定' : '选择好友绑定 (可多选)')}</span>
            </button>
          </Show>
        }
      >
        {/* 选中态：一体化圆润头像胶囊，去除多余更换与解绑文字，各头像独立响应悬浮展示名称，点击整体直接触发更换 */}
        <div
          onClick={handleTrigger}
          style={{
            height: `${targetHeight()}px`,
            'box-sizing': 'border-box',
          }}
          class={[
            shellClass(),
            metrics().paddingClass,
            metrics().roundedClass,
            shellHover(),
            { "opacity-60 !cursor-not-allowed": props.disabled }
          ]}
        >
          <AvatarGroup
            items={avatarGroupItems()}
            size={metrics().avatarSize}
            max={props.max || 4}
            ringWidth={avatarGroupItems().length > 1 ? 1.5 : 0}
            ringColor="#ffffff"
            overflowTitle="已选人员"
          />

          {/* 极简指示小箭头，提示用户点击可展开操作 */}
          <Show when={isInteractive()}>
            <div class="ml-1 mr-0.5 text-[var(--text-muted)] group-hover:text-[var(--brand)] transition-colors flex items-center justify-center shrink-0">
              <div class={`i-carbon-chevron-right ${metrics().arrowSize} opacity-50 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all`} />
            </div>
          </Show>
        </div>
      </Show>
    </div>
  );
};

export default AvatarSlotGroup;
