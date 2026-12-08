import { createSignal, For, createMemo } from '../utils/solidCompat';
import { Card } from './Card';
import { Button } from './Button';
import { IconButton } from './IconButton';
import { Input } from './Input';
import { Checkbox } from './Checkbox';
import { toast } from './Toast';
/**
 * XmProOrgSelector — 组织架构与级联成员选人器组件
 *
 * 提供可视化的部门分级树形导航、中间栏人员多选检索、以及右侧栏已圈选人员购物篮。
 */

interface OrgMember {
  id: string
  name: string
  avatar: string
  email: string
  department: string
}

export function XmProOrgSelector() {
  const [activeDept, setActiveDept] = createSignal('R&D')
  const [searchMemberQuery, setSearchMemberQuery] = createSignal('')
  
  // Selected basket
  const [selectedMembers, setSelectedMembers] = createSignal<OrgMember[]>([
    { id: '1', name: '李智博', avatar: 'L', email: 'zhibo.li@company.com', department: '研发一部' }
  ])

  // Departments List
  const departments = [
    { id: 'HQ', label: '星码集团总部', count: 120 },
    { id: 'R&D', label: '研发一部 (R&D)', count: 42 },
    { id: 'Marketing', label: '品牌营销部', count: 15 },
    { id: 'HR', label: '人力资源与文化部', count: 8 }
  ]

  // Members DB Mock
  const membersDB: Record<string, OrgMember[]> = {
    HQ: [
      { id: '10', name: '张星宇', avatar: 'Z', email: 'xy.zhang@company.com', department: '集团总部' },
      { id: '11', name: '王熙凤', avatar: 'W', email: 'xf.wang@company.com', department: '集团总部' }
    ],
    'R&D': [
      { id: '1', name: '李智博', avatar: 'L', email: 'zhibo.li@company.com', department: '研发一部' },
      { id: '2', name: '赵梓涵', avatar: 'Z', email: 'zh.zhao@company.com', department: '研发一部' },
      { id: '3', name: '钱俊宇', avatar: 'Q', email: 'jy.qian@company.com', department: '研发一部' },
      { id: '4', name: '孙敏雅', avatar: 'S', email: 'my.sun@company.com', department: '研发一部' }
    ],
    Marketing: [
      { id: '5', name: '周泽睿', avatar: 'Z', email: 'zr.zhou@company.com', department: '品牌营销部' },
      { id: '6', name: '吴佳妮', avatar: 'W', email: 'jn.wu@company.com', department: '品牌营销部' }
    ],
    HR: [
      { id: '7', name: '郑思妤', avatar: 'Z', email: 'sy.zheng@company.com', department: '人力资源与文化部' }
    ]
  }

  const currentMembers = createMemo(() => {
    const list = membersDB[activeDept()] || []
    const query = searchMemberQuery().toLowerCase().trim()
    if (!query) return list
    return list.filter(m => m.name.toLowerCase().includes(query) || m.email.toLowerCase().includes(query))
  })

  const isSelected = (id: string) => {
    return selectedMembers().some(m => m.id === id)
  }

  const handleToggleMember = (member: OrgMember) => {
    if (isSelected(member.id)) {
      setSelectedMembers(selectedMembers().filter(m => m.id !== member.id))
    } else {
      setSelectedMembers([...selectedMembers(), member])
    }
  }

  const handleSelectAllDept = () => {
    const currentList = membersDB[activeDept()] || []
    const toAdd = currentList.filter(m => !isSelected(m.id))
    setSelectedMembers([...selectedMembers(), ...toAdd])
    toast.success(`已添加该部门全部人员共 ${toAdd.length} 位。`)
  }

  const handleSaveSelection = () => {
    toast.success(`成员选择确认成功！共选择 ${selectedMembers().length} 人。`)
  }

  return (
    <Card variant="glass" class="p-5 space-y-4 text-left">
      <div>
        <h3 class="text-sm font-700 text-[var(--text-primary)]">企业级组织成员级联选择器</h3>
        <p class="text-xs text-[var(--text-secondary)] mt-0.5">支持跨部门圈选数人并预览最终提交名单</p>
      </div>

      {/* 三栏布局 */}
      <div class="grid grid-cols-1 md:grid-cols-12 border border-[var(--border)] rounded-xl overflow-hidden min-h-[300px] text-xs">
        
        {/* 1. 左侧：部门层级 */}
        <div class="md:col-span-3 bg-[rgba(255,255,255,0.05)] border-r border-[var(--border)] p-3 space-y-1.5">
          <span class="text-[10px] font-700 text-[var(--text-muted)] block mb-2">组织部门架构</span>
          <For keyed={false} each={departments}>
            {(dept) => (
              <button 
                onClick={() => setActiveDept(dept().id)}
                class={`w-full text-left p-2.5 rounded-lg flex items-center justify-between cursor-pointer outline-none transition-colors ${
                  activeDept() === dept().id 
                    ? 'bg-[var(--brand-10)] text-[var(--brand)] font-bold' 
                    : 'hover:bg-[rgba(255,255,255,0.05)] text-[var(--text-secondary)]'
                }`}
              >
                <span class="truncate">{dept().label}</span>
                <span class="text-[9px] text-[var(--text-muted)] font-mono">({dept().count})</span>
              </button>
            )}
          </For>
        </div>

        {/* 2. 中间：部门人员列表 */}
        <div class="md:col-span-5 p-3 flex flex-col gap-3">
          <div class="flex items-center justify-between gap-3">
            <span class="text-[10px] font-700 text-[var(--text-muted)]">部门成员</span>
            <Button variant="ghost" size="xs" onClick={handleSelectAllDept}>
              本组全选
            </Button>
          </div>

          <Input
            size="sm"
            prefixIcon="i-carbon-search"
            placeholder="拼音/姓名/邮箱检索..."
            value={searchMemberQuery()}
            onInput={(v: any) => setSearchMemberQuery(typeof v === 'string' ? v : v?.currentTarget?.value ?? '')}
          />

          <div class="flex-1 overflow-y-auto divide-y divide-[var(--border)] max-h-56 pr-1">
            <For keyed={false} each={currentMembers()} fallback={
              <div class="p-8 text-center text-xs text-[var(--text-muted)]">该组下无匹配的成员</div>
            }>
              {(member) => (
                <div
                  class="flex items-center gap-3 py-2.5 cursor-pointer hover:bg-[var(--bg-hover,#f9fafb)] transition-colors px-1.5 rounded"
                  onClick={() => handleToggleMember(member())}
                >
                  <div onClick={(e) => e.stopPropagation()}>
                    <Checkbox
                      checked={isSelected(member().id)}
                      onChange={() => handleToggleMember(member())}
                    />
                  </div>
                  <div class="w-6 h-6 rounded-full bg-[var(--brand-10)] border border-[rgba(var(--brand-rgb),0.2)] flex items-center justify-center text-[10px] text-[var(--brand)] font-bold select-none shrink-0">
                    {member().avatar}
                  </div>
                  <div class="flex-1 min-w-0">
                    <div class="font-600 text-[var(--text-primary)] truncate">{member().name}</div>
                    <div class="text-[9px] text-[var(--text-muted)] truncate">{member().email}</div>
                  </div>
                </div>
              )}
            </For>
          </div>
        </div>

        {/* 3. 右侧：已选择人选（购物篮） */}
        <div class="md:col-span-4 bg-[#f9fafb] border-l border-[var(--border)] p-3 flex flex-col gap-3">
          <div class="flex items-center justify-between">
            <span class="text-[10px] font-700 text-[var(--text-muted)]">已圈选 ({selectedMembers().length} 人)</span>
            <Button
              variant="ghost"
              size="xs"
              class="!text-rose-500"
              disabled={selectedMembers().length === 0}
              confirmTitle="确定清空已圈选成员吗？"
              confirmOkVariant="danger"
              onConfirm={() => setSelectedMembers([])}
            >
              清空
            </Button>
          </div>

          <div class="flex-1 overflow-y-auto max-h-64 pr-1 space-y-1.5">
            <For keyed={false} each={selectedMembers()} fallback={
              <div class="p-8 text-center text-[10px] text-[var(--text-muted)]">请在左侧勾选添加成员</div>
            }>
              {(member) => (
                <div class="flex items-center justify-between p-2 bg-white border border-[var(--border)] rounded-lg">
                  <div class="flex items-center gap-2 truncate">
                    <div class="w-5 h-5 rounded-full bg-[var(--brand-10)] text-[var(--brand)] text-[9px] font-bold flex items-center justify-center shrink-0">
                      {member().avatar}
                    </div>
                    <div class="truncate">
                      <span class="font-600 text-[var(--text-primary)]">{member().name}</span>
                      <span class="text-[9px] text-[var(--text-muted)] ml-1.5">({member().department})</span>
                    </div>
                  </div>
                  <IconButton
                    size="xs"
                    variant="ghost"
                    icon="i-carbon-close"
                    aria-label={`移除 ${member().name}`}
                    onClick={() => handleToggleMember(member())}
                  />
                </div>
              )}
            </For>
          </div>
        </div>
      </div>

      {/* 底部保存提交 */}
      <div class="flex justify-end gap-2 pt-2">
        <Button variant="primary" size="sm" onClick={handleSaveSelection}>
          确认人员圈选
        </Button>
      </div>
    </Card>
  )
}
