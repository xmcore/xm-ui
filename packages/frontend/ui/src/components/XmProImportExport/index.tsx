import { createSignal, Show, For } from '../../utils/solidCompat';
import { Card } from '../Card';
import { Button } from '../Button';
import { toast } from '../Toast';
import { FieldMapping, ValidationErrorRow } from './types';
import { MappingSection } from './MappingSection';
import { ValidationErrorSection } from './ValidationErrorSection';
export * from './types'

export function XmProImportExport() {
  const [step, setStep] = createSignal(1)
  const [fileName, setFileName] = createSignal('')
  const [dragging, setDragging] = createSignal(false)
  const [progress, setProgress] = createSignal(0)
  const [importing, setImporting] = createSignal(false)

  const systemFields = [
    { value: 'name', label: '姓名 (name)' },
    { value: 'email', label: '电子邮箱 (email)' },
    { value: 'phone', label: '手机号码 (phone)' }
  ]
  const [mappings, setMappings] = createSignal<FieldMapping[]>([
    { fileField: '客户名称', systemField: 'name' },
    { fileField: '联系邮箱', systemField: 'email' },
    { fileField: '电话/手机', systemField: 'phone' }
  ])

  const [validationErrors, setValidationErrors] = createSignal<ValidationErrorRow[]>([
    { id: 1, name: '张小强', email: 'xiaoqiang@invalid', phone: '13888888888', error: '邮箱格式不合规' },
    { id: 2, name: '李阿美', email: 'amei@xm.com', phone: '12345', error: '手机号不是11位有效数字' }
  ])
  const [editingCell, setEditingCell] = createSignal<{ rowId: number; field: 'name' | 'email' | 'phone' } | null>(null)

  const handleDragOver = (e: DragEvent) => {
    e.preventDefault()
    setDragging(true)
  }

  const handleDragLeave = () => {
    setDragging(false)
  }

  const handleDrop = (e: DragEvent) => {
    e.preventDefault()
    setDragging(false)
    if (e.dataTransfer?.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0]
      if (file.name.endsWith('.csv') || file.name.endsWith('.xlsx')) {
        setFileName(file.name)
        toast.success(`已加载文件: ${file.name}`)
        setStep(2)
      } else {
        toast.error('仅支持上传 .csv 或 .xlsx 格式的数据模板文件')
      }
    }
  }

  const simulateProgress = () => {
    setImporting(true)
    setProgress(0)
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval)
          setImporting(false)
          setStep(4)
          toast.success('数据物理节点汇入已全部顺利完成！')
          return 100
        }
        return prev + 10
      })
    }, 150)
  }

  const updateMapping = (index: number, systemField: string) => {
    const updated = [...mappings()]
    updated[index] = { ...updated[index], systemField }
    setMappings(updated)
  }

  const handleCellEdit = (rowId: number, field: 'name' | 'email' | 'phone', value: string) => {
    const updated = validationErrors().map((row) => {
      if (row.id === rowId) {
        const newRow = { ...row, [field]: value }
        let error = ''
        if (field === 'email' && !value.includes('@')) {
          error = '邮箱格式不合规'
        } else if (field === 'phone' && value.length !== 11) {
          error = '手机号不是11位有效数字'
        }
        return { ...newRow, error }
      }
      return row
    })
    setValidationErrors(updated)
    setEditingCell(null)
  }

  return (
    <div class="space-y-6 w-full text-left">
      <div class="grid grid-cols-4 gap-2 border-b border-[var(--border)] pb-4 text-center">
        <For keyed={false} each={['1. 拖拽上传', '2. 字段映射', '3. 异常审查', '4. 完成导入']}>
          {(label, i) => (
            <div
              class={`pb-2 text-xs font-600 transition-all ${
                step() === i + 1
                  ? 'border-b-2 border-[var(--brand)] text-[var(--brand)]'
                  : step() > i + 1
                  ? 'text-[var(--text-primary)] opacity-80'
                  : 'text-[var(--text-muted)]'
              }`}
            >
              {label()}
            </div>
          )}
        </For>
      </div>

      <Card variant="glass" class="p-6">
        <Show when={step() === 1}>
          <div class="space-y-4">
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              class={`border-2 border-dashed rounded-2xl p-12 text-center transition-all cursor-pointer flex flex-col items-center gap-3 ${
                dragging()
                  ? 'border-[var(--brand)] bg-[var(--brand-5)]'
                  : 'border-[var(--border)] hover:border-[var(--border-subtle)]'
              }`}
            >
              <div class="w-12 h-12 rounded-full bg-[var(--brand-10)] flex items-center justify-center text-[var(--brand)] text-2xl">
                <span class="i-carbon-document-import" />
              </div>
              <div class="space-y-1">
                <h4 class="font-600 text-sm text-[var(--text-primary)]">拖拽 CSV / Excel 文件至此</h4>
                <p class="text-xs text-[var(--text-secondary)]">或者点击此处从本地磁盘选择文件上传</p>
              </div>
              <input
                type="file"
                class="hidden"
                id="file-upload-input"
                accept=".csv,.xlsx"
                onChange={(e) => {
                  const files = e.currentTarget.files
                  if (files && files.length > 0) {
                    setFileName(files[0].name)
                    setStep(2)
                  }
                }}
              />
              <label for="file-upload-input" class="mt-2">
                <Button variant="primary" class="pointer-events-none">浏览文件</Button>
              </label>
            </div>
            <div class="flex items-center justify-between text-xs text-[var(--text-secondary)] p-3 bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.05)] rounded-xl">
              <span>提供标准物理列映射模版供快速导入</span>
              <a href="#" class="text-[var(--brand)] font-600 hover:underline">下载导入模板.csv</a>
            </div>
          </div>
        </Show>

        <Show when={step() === 2}>
          <div class="space-y-4">
            <div class="space-y-1">
              <h4 class="font-600 text-sm text-[var(--text-primary)]">配对上传字段与系统数据项</h4>
              <p class="text-xs text-[var(--text-secondary)]">系统会尝试智能猜测，不匹配的项请手动选择映射关系。</p>
            </div>

            <MappingSection
              mappings={mappings()}
              systemFields={systemFields}
              updateMapping={updateMapping}
            />

            <div class="flex justify-between pt-4 border-t border-[var(--border)]">
              <Button onClick={() => setStep(1)} variant="ghost">上一步</Button>
              <Button onClick={() => setStep(3)} variant="primary">验证并继续</Button>
            </div>
          </div>
        </Show>

        <Show when={step() === 3}>
          <div class="space-y-4">
            <div class="space-y-1">
              <div class="flex justify-between items-center">
                <h4 class="font-600 text-sm text-[var(--text-primary)]">发现 {validationErrors().length} 条格式异常记录</h4>
                <span class="text-xs text-rose-400 font-600 bg-[rgba(244,63,94,0.1)] border border-[rgba(244,63,94,0.2)] px-2 py-0.5 rounded">
                  双击单元格可立即在列表内修改修复
                </span>
              </div>
              <p class="text-xs text-[var(--text-secondary)]">在前端修复这些异常后即可一键全部导入系统。</p>
            </div>

            <ValidationErrorSection
              validationErrors={validationErrors()}
              editingCell={editingCell()}
              setEditingCell={setEditingCell}
              handleCellEdit={handleCellEdit}
            />

            <div class="flex justify-between pt-4 border-t border-[var(--border)]">
              <Button onClick={() => setStep(2)} variant="ghost" disabled={importing()}>上一步</Button>
              <Button
                onClick={simulateProgress}
                variant="primary"
                loading={importing()}
                disabled={validationErrors().some((r) => r.error !== '')}
              >
                立即开始物理汇入
              </Button>
            </div>
          </div>
        </Show>

        <Show when={step() === 4}>
          <div class="text-center py-6 space-y-4">
            <div class="w-16 h-16 rounded-full bg-[rgba(16,185,129,0.1)] border border-[rgba(16,185,129,0.2)] flex items-center justify-center text-emerald-400 text-3xl mx-auto">
              <span class="i-carbon-checkmark-outline" />
            </div>
            <div class="space-y-1">
              <h3 class="font-bold text-[var(--text-primary)] text-sm">导入流程全部就绪</h3>
              <p class="text-xs text-[var(--text-secondary)]">数据表已成功轮转，数据索引已更新。</p>
            </div>
            <div class="flex justify-center gap-3 mt-4">
              <Button variant="primary" onClick={() => setStep(1)}>再导一次</Button>
              <Button onClick={() => toast.success('已切换至主控制台数据视图')}>返回大屏</Button>
            </div>
          </div>
        </Show>

        <Show when={importing()}>
          <div class="mt-4 p-4 rounded-xl bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.05)] space-y-2 animate-in fade-in duration-200">
            <div class="flex justify-between text-xs text-[var(--text-secondary)]">
              <span>数据合并与物理存储节点轮播中...</span>
              <span>{progress()}%</span>
            </div>
            <div class="w-full bg-[rgba(255,255,255,0.1)] h-1.5 rounded-full overflow-hidden">
              <div
                class="bg-gradient-to-r from-[var(--brand)] to-teal-400 h-full transition-all duration-150"
                style={{ width: `${progress()}%` }}
              />
            </div>
          </div>
        </Show>
      </Card>
    </div>
  )
}
export default XmProImportExport;
