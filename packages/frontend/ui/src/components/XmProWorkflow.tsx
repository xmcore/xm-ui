import { createSignal, Show, For } from '../utils/solidCompat';
import { Card } from './Card';
import { Button } from './Button';
import { IconButton } from './IconButton';
import { Input } from './Input';
import { Textarea } from './Textarea';
import { Signature } from './Signature';
import { toast } from './Toast';
export interface WorkflowNode {
  title: string
  approver: string
  avatar: string
  time?: string
  remark?: string
  status: 'approved' | 'pending' | 'rejected'
}

export function XmProWorkflow(props: { embedded?: boolean } = {}) {
  const [showSign, setShowSign] = createSignal(false)
  const [comment, setComment] = createSignal('')
  const [status, setStatus] = createSignal<'idle' | 'approved' | 'rejected'>('idle')

  const requestInfo = {
    id: 'REQ-2026-0527',
    title: 'Tiangong 集群弹性扩容与节点轮转采购申请',
    applicant: '张小强 (DevOps 研发组)',
    time: '2026-05-27 10:20',
    amount: '¥86,400.00',
    reason: '为应对 xm-wifi 在高峰段的 Web 流量波动，需紧急申请物理算力节点加入生产环境负载均衡节点池。采购包包括阿里云 4 台 64C256G 云主机及 2 个极速 SSD 固态数据盘节点。',
    files: ['阿里云账单_节点物理映射表.pdf', 'SSL_采购授权证明.png']
  }

  const [nodes, setNodes] = createSignal<WorkflowNode[]>([
    { title: '发起申请', approver: '张小强', avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&q=8', time: '05-27 10:20', remark: '提交申请，请相关主管加急审核。', status: 'approved' },
    { title: '部门主管审核', approver: '李主管', avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=80&q=8', time: '05-27 11:15', remark: '算力节点规格已对齐，符合本季度核心研发预算指标，同意。', status: 'approved' },
    { title: '财务主管核算', approver: '财务王姐', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=80&q=8', status: 'pending' }
  ])

  const handleApprove = (signatureDataUrl: string) => {
    setShowSign(false)
    setStatus('approved')
    
    // Add approved step to nodes list
    const updated = nodes().map(node => {
      if (node.status === 'pending') {
        return {
          ...node,
          status: 'approved',
          time: '刚刚',
          remark: comment() || '通过，已加签确认。'
        } as WorkflowNode
      }
      return node
    })
    setNodes(updated)
    toast.success('您已成功签字同意本次审批申请。')
  }

  const handleReject = () => {
    setStatus('rejected')
    const updated = nodes().map(node => {
      if (node.status === 'pending') {
        return {
          ...node,
          status: 'rejected',
          time: '刚刚',
          remark: comment() || '驳回，请检查算力节点预算明细。'
        } as WorkflowNode
      }
      return node
    })
    setNodes(updated)
    toast.error('申请已被驳回。')
  }

  return (
    <div class={`space-y-6 w-full text-left relative ${props.embedded ? '' : 'pb-20'}`}>
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* 左栏：申请内容详情 */}
        <div class="lg:col-span-7 space-y-4">
          <Card variant="glass" class="p-6 space-y-4">
            <div>
              <div class="flex items-center gap-2">
                <span class="text-[10px] bg-[var(--brand-10)] text-[var(--brand)] font-600 px-2 py-0.5 rounded border border-[var(--brand-20)] uppercase">
                  {requestInfo.id}
                </span>
                <span class="text-xs text-[var(--text-muted)]">{requestInfo.time}</span>
              </div>
              <h2 class="text-base font-700 text-[var(--text-primary)] mt-2">{requestInfo.title}</h2>
            </div>

            <div class="grid grid-cols-2 gap-4 border-t border-b border-[var(--border)] py-4 text-xs">
              <div>
                <span class="text-[var(--text-secondary)]">申请人</span>
                <p class="font-600 text-[var(--text-primary)] mt-0.5">{requestInfo.applicant}</p>
              </div>
              <div>
                <span class="text-[var(--text-secondary)]">预估采购预算</span>
                <p class="font-700 text-[var(--brand)] mt-0.5">{requestInfo.amount}</p>
              </div>
            </div>

            <div class="space-y-1.5 text-xs text-left">
              <span class="text-[var(--text-secondary)]">申请事由描述</span>
              <p class="text-[var(--text-primary)] leading-relaxed bg-[rgba(255,255,255,0.05)] p-3 rounded-xl border border-[rgba(255,255,255,0.05)]">
                {requestInfo.reason}
              </p>
            </div>

            <div class="space-y-2 text-xs">
              <span class="text-[var(--text-secondary)]">物理附件 (2)</span>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <For keyed={false} each={requestInfo.files}>
                  {(file) => (
                    <div class="flex items-center gap-2 p-2 rounded-xl bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.05)] hover:border-[var(--border-subtle)] transition-all cursor-pointer">
                      <span class="i-carbon-document text-base text-[var(--brand)]" />
                      <span class="text-xs text-[var(--text-primary)] truncate flex-1">{file()}</span>
                      <span class="i-carbon-download text-xs text-[var(--text-secondary)]" />
                    </div>
                  )}
                </For>
              </div>
            </div>
          </Card>
        </div>

        {/* 右栏：流转时光轴 */}
        <div class="lg:col-span-5 space-y-4">
          <Card variant="glass" class="p-6 space-y-4">
            <h3 class="text-xs font-700 text-[var(--text-secondary)] uppercase tracking-wider">审批流转链路</h3>

            <div class="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-[1.5px] before:bg-[var(--border)]">
              <For keyed={false} each={nodes()}>
                {(node) => (
                  <div class="relative space-y-2">
                    {/* 指针指示器 */}
                    <div
                      class={`absolute -left-[22px] top-1 w-3 h-3 rounded-full border-2 ${
                        node().status === 'approved'
                          ? 'bg-emerald-500 border-[rgba(16,185,129,0.3)]'
                          : node().status === 'rejected'
                          ? 'bg-rose-500 border-[rgba(244,63,94,0.3)]'
                          : 'bg-amber-500 border-[rgba(245,158,11,0.3)] animate-pulse'
                      }`}
                    />

                    <div class="flex justify-between items-start text-xs">
                      <div>
                        <span class="font-600 text-[var(--text-primary)]">{node().title}</span>
                        <div class="flex items-center gap-1.5 mt-1">
                          <img src={node().avatar} class="w-4 h-4 rounded-full" />
                          <span class="text-[10px] text-[var(--text-secondary)]">{node().approver}</span>
                        </div>
                      </div>
                      <Show when={node().time}>
                        <span class="text-[10px] text-[var(--text-muted)]">{node().time}</span>
                      </Show>
                    </div>

                    <Show when={node().remark}>
                      <div class="text-[11px] p-2.5 rounded-lg bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.05)] text-[var(--text-secondary)] italic leading-normal">
                        "{node().remark}"
                      </div>
                    </Show>
                  </div>
                )}
              </For>
            </div>
          </Card>
        </div>
      </div>

      {/* 底部审批条：独立页面为视口悬浮条；嵌入预览（embedded）改内联流式，避免 fixed 逃出容器乱排版 */}
      <Show when={status() === 'idle'}>
        <div
          class={
            props.embedded
              ? 'mt-6 bg-[var(--bg-card)] border border-[var(--border)] p-4 rounded-2xl flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 shadow-sm'
              : 'fixed bottom-4 left-4 right-4 lg:left-64 z-40 bg-[var(--bg-card)] backdrop-blur-lg border border-[var(--border)] p-4 rounded-2xl flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 shadow-2xl animate-in slide-in-from-bottom duration-300'
          }
        >
          <div class="flex-1">
            <Input
              placeholder="请输入审批处理批注意见（选填）..."
              value={comment()}
              onInput={(e) => setComment(e.currentTarget.value)}
              size="sm"
            />
          </div>
          <div class="flex gap-2 justify-end">
            <Button variant="danger" size="sm" onClick={handleReject}>
              驳回申请
            </Button>
            <Button variant="primary" size="sm" onClick={() => setShowSign(true)}>
              签字同意
            </Button>
          </div>
        </div>
      </Show>

      {/* 签字确认弹窗：embedded 时收敛为组件内绝对定位遮罩，不覆盖全视口 */}
      <Show when={showSign()}>
        <div class={`${props.embedded ? 'absolute' : 'fixed'} inset-0 bg-[rgba(0,0,0,0.6)] backdrop-blur-sm z-50 flex items-center justify-center p-4`}>
          <Card variant="glass" class="w-full max-w-md p-6 space-y-4">
            <div class="flex justify-between items-center">
              <h3 class="font-bold text-[var(--text-primary)] text-sm">请在下方画板签名以核发审批</h3>
              <IconButton icon="i-carbon-close" size="sm" variant="ghost" onClick={() => setShowSign(false)} />
            </div>
            <div class="border border-[var(--border)] rounded-xl overflow-hidden bg-[rgba(0,0,0,0.2)]">
              <Signature onSave={handleApprove} />
            </div>
            <p class="text-[10px] text-gray-500 text-center">
              完成签字并点击保存以注入签名印章到交易流水中。
            </p>
          </Card>
        </div>
      </Show>
    </div>
  )
}
