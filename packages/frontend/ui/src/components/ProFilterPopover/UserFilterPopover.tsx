import { createSignal, createMemo, For, Show } from '../../utils/solidCompat'
import { XmDropdownPanel } from '../XmDropdownPanel'
import { Input } from '../Input'
import { UserBadge } from '../UserBadge'
import { ProFilterTrigger } from './ProFilterTrigger'
import { getRecentUsersList, recordUserUsage, type CachedRecentUser } from './storage'
import type { UserFilterPopoverProps } from './types'

export function UserFilterPopover(props: UserFilterPopoverProps) {
  const [keyword, setKeyword] = createSignal('')

  const isActive = () => !!props.value && props.value !== 'all'

  // 从历史缓存中匹配当前选中的用户
  const activeUser = createMemo(() => {
    if (!props.value || props.value === 'all') return null
    return getRecentUsersList().find((u) => u.id === props.value || u.name === props.value)
  })

  const activeLabelNode = () => {
    const u = activeUser()
    const text = u ? (u.name || u.phone || u.id) : props.value
    return (
      <span class="inline-flex items-center gap-1 truncate max-w-[120px]">
        <span class="i-carbon-user text-xs text-[var(--brand)] shrink-0" />
        <span class="truncate">{text}</span>
      </span>
    )
  }

  // 历史最近用户列表
  const recentUsers = createMemo(() => {
    const list = getRecentUsersList()
    const kw = keyword().trim().toLowerCase()
    if (!kw) return list
    return list.filter(
      (u) =>
        u.id.toLowerCase().includes(kw) ||
        (u.name && u.name.toLowerCase().includes(kw)) ||
        (u.phone && u.phone.includes(kw))
    )
  })

  return (
    <XmDropdownPanel
      align="left"
      showArrow={true}
      arrowBg="var(--bg-elevated, #ffffff)"
      arrowBorder="var(--border-subtle, #e5e7eb)"
      panelClass="w-[320px] max-w-[calc(100vw-32px)] p-3.5 bg-[var(--bg-elevated,#ffffff)] border border-[var(--border-subtle,#e5e7eb)] rounded-2xl shadow-xl select-none box-border"
      preventContentClose={true}
      closeOnClickOutside={true}
      trigger={(ctx) => (
        <ProFilterTrigger
          icon="i-carbon-user"
          label={props.label || '用户'}
          activeLabel={activeLabelNode()}
          isActive={isActive()}
          tooltip={ctx.open() ? undefined : '按用户账号/ID筛选'}
          onClear={() => props.onChange(undefined)}
          disabled={props.disabled}
          size={props.size}
        />
      )}
    >
      {(ctx) => {
        const handleSelect = (user?: CachedRecentUser | string) => {
          if (!user) {
            props.onChange(undefined)
          } else if (typeof user === 'string') {
            const val = user.trim()
            if (val) {
              recordUserUsage({ id: val, name: val })
            }
            props.onChange(val || undefined)
          } else {
            recordUserUsage(user)
            props.onChange(user.id)
          }
          ctx.close()
          setKeyword('')
        }

        return (
          <>
            {/* 顶栏 */}
            <div class="flex items-center justify-between pb-1.5 border-b border-[var(--border-subtle)] text-xs gap-2">
              <span class="font-600 text-[var(--text-primary)] flex items-center gap-1.5 shrink-0">
                <span class="i-carbon-user text-[var(--brand)] text-sm shrink-0" />
                <span>筛选指定用户</span>
              </span>
              <button
                type="button"
                onClick={() => handleSelect(undefined)}
                class="text-[11px] text-[var(--text-muted)] hover:text-[var(--brand)] cursor-pointer transition font-medium shrink-0 bg-transparent border-none"
              >
                全部用户 (重置)
              </button>
            </div>

      {/* 检索/输入框 */}
      <div class="mt-2 mb-1">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (keyword().trim()) {
              handleSelect(keyword().trim())
            }
          }}
        >
          <Input
            size="sm"
            prefixIcon="i-carbon-search"
            placeholder={props.placeholder || '输入用户名/手机号/ID...'}
            clearable={true}
            value={keyword()}
            onInput={setKeyword}
          />
        </form>
      </div>

      {/* 手动确认输入的关键词 */}
      <Show when={keyword().trim()}>
        <div
          onClick={() => handleSelect(keyword().trim())}
          class="px-2 py-1.5 rounded-lg bg-[var(--bg-hover)] hover:bg-[rgba(var(--brand-rgb),0.1)] hover:text-[var(--brand)] text-xs text-[var(--text-secondary)] cursor-pointer transition flex items-center justify-between mb-1"
        >
          <span>匹配用户账号: <strong class="text-[var(--brand)]">{keyword().trim()}</strong></span>
          <span class="i-carbon-arrow-right text-xs" />
        </div>
      </Show>

      {/* 最近搜索与历史用户列表 */}
      <div class="flex flex-col gap-1 mt-0.5">
        <div class="flex items-center justify-between text-[10px] font-600 text-[var(--text-muted)]">
          <span class="flex items-center gap-1">
            <span class="i-carbon-time text-[11px]" />
            最近筛选用户
          </span>
        </div>

        <div class="max-h-48 overflow-y-auto xm-scrollbar flex flex-col gap-0.5 px-0.5 mt-0.5">
          <Show
            when={recentUsers().length > 0}
            fallback={
              <div class="py-6 text-center text-xs text-[var(--text-muted)]">
                暂无历史用户缓存，请输入用户名筛选
              </div>
            }
          >
            <For keyed={false} each={recentUsers()}>
              {(u) => {
                const isSelected = createMemo(() => props.value === u().id)
                return (
                  <div
                    onClick={() => handleSelect(u())}
                    class={`flex items-center justify-between px-2 py-1.5 rounded-lg cursor-pointer transition text-xs ${
                      isSelected()
                        ? 'bg-[rgba(var(--brand-rgb),0.1)] text-[var(--brand)] font-600'
                        : 'hover:bg-[var(--bg-hover)] text-[var(--text-primary)]'
                    }`}
                  >
                    <UserBadge
                      userId={u().id}
                      name={u().name || u().phone || u().id}
                      avatar={u().avatar}
                      meta={u().id ? `${u().id.slice(0, 8)}...` : undefined}
                      size="xs"
                    />
                    <Show when={isSelected()}>
                      <span class="i-carbon-checkmark text-sm text-[var(--brand)] shrink-0 ml-2" />
                    </Show>
                  </div>
                )
              }}
            </For>
          </Show>
          </div>
        </div>
      </>
      )
    }}
  </XmDropdownPanel>
  )
}
