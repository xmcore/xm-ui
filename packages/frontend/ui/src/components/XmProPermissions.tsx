import { createSignal, For, Show } from '../utils/solidCompat';
import { Card } from './Card';
import { Button } from './Button';
import { Select } from './Select';
import { toast } from './Toast';
export interface PermissionRow {
  resource: string
  label: string
  actions: {
    read: boolean
    create: boolean
    update: boolean
    delete: boolean
    export: boolean
  }
}

export function XmProPermissions() {
  const [role, setRole] = createSignal('editor')
  const [changesCount, setChangesCount] = createSignal(0)
  const [activeTab, setActiveTab] = createSignal<'matrix' | 'members'>('matrix')

  // Matrix data state
  const [matrixData, setMatrixData] = createSignal<PermissionRow[]>([
    { resource: 'orders', label: '订单管理 (orders)', actions: { read: true, create: true, update: true, delete: false, export: false } },
    { resource: 'finance', label: '财务核算 (finance)', actions: { read: true, create: false, update: false, delete: false, export: false } },
    { resource: 'users', label: '用户管理 (users)', actions: { read: true, create: true, update: true, delete: false, export: true } },
    { resource: 'settings', label: '系统设置 (settings)', actions: { read: false, create: false, update: false, delete: false, export: false } }
  ])

  // Member shuttle state
  const [availableUsers, setAvailableUsers] = createSignal([
    { id: 1, name: '张小强', dept: '技术部' },
    { id: 2, name: '王阿红', dept: '运营部' },
    { id: 3, name: '李明', dept: '财务部' }
  ])
  const [assignedUsers, setAssignedUsers] = createSignal([
    { id: 4, name: '陈经理', dept: '管理层' }
  ])

  const togglePermission = (resIndex: number, actionKey: 'read' | 'create' | 'update' | 'delete' | 'export') => {
    const updated = [...matrixData()]
    const row = { ...updated[resIndex] }
    const actions = { ...row.actions }
    actions[actionKey] = !actions[actionKey]
    row.actions = actions
    updated[resIndex] = row
    setMatrixData(updated)
    setChangesCount((c) => c + 1)
  }

  const assignUser = (user: { id: number; name: string; dept: string }) => {
    setAvailableUsers(availableUsers().filter((u) => u.id !== user.id))
    setAssignedUsers([...assignedUsers(), user])
    setChangesCount((c) => c + 1)
  }

  const removeUser = (user: { id: number; name: string; dept: string }) => {
    setAssignedUsers(assignedUsers().filter((u) => u.id !== user.id))
    setAvailableUsers([...availableUsers(), user])
    setChangesCount((c) => c + 1)
  }

  const handleSave = () => {
    toast.success(`权限矩阵更新已安全提交审计！修改点数: ${changesCount()}`)
    setChangesCount(0)
  }

  const handleReset = () => {
    setChangesCount(0)
    toast.info('矩阵状态已恢复至初始配置')
  }

  return (
    <div class="space-y-6 w-full text-left relative">
      {/* 角色与功能选择 */}
      <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-[var(--bg-card)] border border-[var(--border)] p-4 rounded-2xl backdrop-blur-md">
        <div class="flex items-center gap-3">
          <div class="w-40">
            <Select
              value={role()}
              onChange={(val) => {
                setRole(val)
                toast.info(`已载入角色配置: ${val}`)
              }}
              options={[
                { value: 'admin', label: '超级管理员 (admin)' },
                { value: 'editor', label: '运营编辑 (editor)' },
                { value: 'finance_ops', label: '财务审计 (finance_ops)' }
              ]}
            />
          </div>
          <div class="flex border border-[var(--border)] rounded-xl overflow-hidden text-xs font-600 bg-[rgba(255,255,255,0.05)]">
            <button
              onClick={() => setActiveTab('matrix')}
              class={`px-4 py-2 transition-all ${
                activeTab() === 'matrix' ? 'bg-[var(--brand)] text-white' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              权限二维矩阵
            </button>
            <button
              onClick={() => setActiveTab('members')}
              class={`px-4 py-2 transition-all ${
                activeTab() === 'members' ? 'bg-[var(--brand)] text-white' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              关联角色成员
            </button>
          </div>
        </div>
        <p class="text-xs text-[var(--text-secondary)]">当前角色挂载权限项与系统账户映射</p>
      </div>

      {/* 矩阵选项卡 */}
      <Show when={activeTab() === 'matrix'}>
        <Card variant="glass" class="p-6 overflow-x-auto">
          <table class="w-full text-xs border-collapse min-w-[600px]">
            <thead>
              <tr class="bg-[rgba(255,255,255,0.05)] border-b border-[var(--border)] text-[var(--text-secondary)] font-600">
                <th class="p-3 text-left">业务资源模块</th>
                <th class="p-3 text-center">读取 (R)</th>
                <th class="p-3 text-center">创建 (C)</th>
                <th class="p-3 text-center">更新 (U)</th>
                <th class="p-3 text-center">删除 (D)</th>
                <th class="p-3 text-center">批量导出 (E)</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[var(--border)]">
              <For keyed={false} each={matrixData()}>
                {(row, rIndex) => (
                  <tr class="hover:bg-[rgba(255,255,255,0.05)] transition-colors">
                    <td class="p-3 font-600 text-[var(--text-primary)]">{row().label}</td>
                    <For keyed={false} each={['read', 'create', 'update', 'delete', 'export'] as const}>
                      {(action) => (
                        <td class="p-3 text-center">
                          <button
                            onClick={() => togglePermission(rIndex, action())}
                            class={`w-6 h-6 rounded-lg border transition-all inline-flex items-center justify-center cursor-pointer outline-none ${
                              row().actions[action()]
                                ? 'bg-[rgba(16,185,129,0.1)] border-[rgba(16,185,129,0.3)] text-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.2)]'
                                : 'border-[var(--border)] text-[var(--text-muted)] hover:border-[var(--border-subtle)] bg-[rgba(255,255,255,0.05)]'
                            }`}
                          >
                            <Show when={row().actions[action]}>
                              <span class="i-carbon-checkmark text-sm" />
                            </Show>
                          </button>
                        </td>
                      )}
                    </For>
                  </tr>
                )}
              </For>
            </tbody>
          </table>
        </Card>
      </Show>

      {/* 关联成员穿梭 */}
      <Show when={activeTab() === 'members'}>
        <div class="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
          <Card variant="glass" class="md:col-span-5 p-5 space-y-4">
            <h4 class="text-xs font-700 text-[var(--text-secondary)] uppercase tracking-wider">可选成员仓库</h4>
            <div class="space-y-2 max-h-64 overflow-y-auto pr-1">
              <For keyed={false} each={availableUsers()}>
                {(user) => (
                  <div class="flex items-center justify-between p-3 rounded-xl bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.05)] hover:border-[var(--border-subtle)] transition-all">
                    <div class="text-xs">
                      <div class="font-600 text-[var(--text-primary)]">{user().name}</div>
                      <div class="text-[10px] text-[var(--text-muted)]">{user().dept}</div>
                    </div>
                    <Button size="sm" onClick={() => assignUser(user())}>
                      加入角色 <span class="i-carbon-arrow-right ml-1" />
                    </Button>
                  </div>
                )}
              </For>
              <Show when={availableUsers().length === 0}>
                <div class="text-xs text-[var(--text-muted)] text-center py-8">暂无可供选择的富余员工</div>
              </Show>
            </div>
          </Card>

          <div class="md:col-span-2 flex items-center justify-center">
            <div class="text-xs text-[var(--text-muted)] hidden md:block">
              <span class="i-carbon-transfer text-2xl" />
            </div>
          </div>

          <Card variant="glass" class="md:col-span-5 p-5 space-y-4">
            <h4 class="text-xs font-700 text-emerald-400 uppercase tracking-wider">当前挂载角色下的账户</h4>
            <div class="space-y-2 max-h-64 overflow-y-auto pr-1">
              <For keyed={false} each={assignedUsers()}>
                {(user) => (
                  <div class="flex items-center justify-between p-3 rounded-xl bg-[rgba(16,185,129,0.05)] border border-[rgba(16,185,129,0.1)] hover:border-[rgba(16,185,129,0.2)] transition-all">
                    <div class="text-xs">
                      <div class="font-600 text-[var(--text-primary)]">{user().name}</div>
                      <div class="text-[10px] text-[var(--text-muted)]">{user().dept}</div>
                    </div>
                    <Button size="sm" onClick={() => removeUser(user())}>
                      <span class="i-carbon-arrow-left mr-1" /> 移出
                    </Button>
                  </div>
                )}
              </For>
              <Show when={assignedUsers().length === 0}>
                <div class="text-xs text-[var(--text-muted)] text-center py-8">本角色暂无关联成员账户</div>
              </Show>
            </div>
          </Card>
        </div>
      </Show>

      {/* 底部暂存与 Diff 审计栏 */}
      <Show when={changesCount() > 0}>
        <div class="bg-[var(--bg-card)] backdrop-blur-lg border border-[var(--brand-30)] p-4 rounded-2xl flex items-center justify-between shadow-2xl animate-in slide-in-from-bottom duration-300">
          <div class="flex items-center gap-2.5 text-xs text-[var(--text-primary)]">
            <span class="i-carbon-security text-sm text-[var(--brand)] animate-pulse" />
            <span>检测到本地有 <strong>{changesCount()}</strong> 项变更尚未同步。请完成审计核对后提交。</span>
          </div>
          <div class="flex gap-2">
            <Button size="sm" onClick={handleReset}>撤销变更</Button>
            <Button size="sm" variant="primary" onClick={handleSave}>提交物理审计并保存</Button>
          </div>
        </div>
      </Show>
    </div>
  )
}
