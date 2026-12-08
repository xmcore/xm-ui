import { createSignal, createMemo, Show } from '../utils/solidCompat';
import { DialogForm } from '../components/DialogForm';
import { DrawerForm } from '../components/DrawerForm';
import { AutoForm, columnsToFormSchema, type XmFormSchema } from '../components/Form';
import { toast } from '../components/Toast';
export interface TableCrudOptions<T> {
  entityName: string
  /**
   * 表单字段来源（二选一）：
   * - `fields`: 独立的 XmFormSchema[]（向后兼容）
   * - `columns`: 直接传入表格的列定义，自动从 `formField` 中提取
   * 若同时传入，`fields` 优先。
   */
  fields?: XmFormSchema[]
  columns?: Array<{ key: string; title: any; formField?: boolean | import('../components/Form/AutoForm').XmColumnFormField }>
  onSave: (data: any) => Promise<void>
  onDelete?: (row: T) => Promise<void>
  onRefresh?: () => void
  /** 详情展示模式：drawer 或 dialog，默认 auto (根据字段数量自动判断) */
  mode?: 'drawer' | 'dialog' | 'auto'
}

/**
 * 自动化 CRUD 逻辑钩子 (useTableCrud)
 * 封装了编辑状态管理、表单提交逻辑以及对应的弹窗组件渲染。
 *
 * 支持两种字段来源：
 * 1. 独立 `fields` 数组（传统方式）
 * 2. 从 `columns` 中的 `formField` 自动提取（推荐，一份配置同时驱动表格和表单）
 */
export function useTableCrud<T extends Record<string, any>>(options: TableCrudOptions<T>) {
  const [isOpen, setIsOpen] = createSignal(false)
  const [submitting, setSubmitting] = createSignal(false)
  const [editingRow, setEditingRow] = createSignal<Partial<T> | null>(null)

  /** 最终生效的表单 Schema：fields 优先，否则从 columns 自动提取 */
  const formSchema = createMemo<XmFormSchema[]>(() => {
    if (options.fields && options.fields.length > 0) return options.fields
    if (options.columns) return columnsToFormSchema(options.columns)
    return []
  })

  const handleCreate = () => {
    const defaults: any = {}
    formSchema().forEach(f => {
      if (f.defaultValue !== undefined) defaults[f.key] = f.defaultValue
    })
    setEditingRow(defaults)
    setIsOpen(true)
  }

  const handleEdit = (row: T) => {
    setEditingRow({ ...row })
    setIsOpen(true)
  }

  const handleSubmit = async (values: any) => {
    setSubmitting(true)
    try {
      const payload = { ...editingRow(), ...values }
      await options.onSave(payload)
      toast.success(`${options.entityName}${editingRow()?.id ? '更新' : '创建'}成功`)
      setIsOpen(false)
      options.onRefresh?.()
    } catch (err: any) {
      toast.error(err.message || '操作失败')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (row: T) => {
    if (!options.onDelete) return
    try {
      await options.onDelete(row)
      toast.success(`${options.entityName}已删除`)
      options.onRefresh?.()
    } catch (err: any) {
      toast.error(err.message || '删除失败')
    }
  }

  /** 返回渲染好的弹窗/抽屉组件 */
  const CrudModals = () => {
    const isDrawerMode = () => {
      if (options.mode === 'drawer') return true
      if (options.mode === 'dialog') return false
      // 联动弹出层：当行数据较长（> 10 字段）时，点击编辑自动拉出侧边 Drawer 抽屉，而非居中 Modal
      return formSchema().length > 10
    }

    const title = () => editingRow()?.id ? `编辑${options.entityName}` : `新建${options.entityName}`

    return (
      <Show
        when={isDrawerMode()}
        fallback={
          <DialogForm
            title={title()}
            open={isOpen()}
            onClose={() => setIsOpen(false)}
            initialValues={editingRow() || {}}
            onSubmit={handleSubmit}
            loading={submitting()}
          >
            <AutoForm schema={formSchema()} values={editingRow() || {}} />
          </DialogForm>
        }
      >
        <DrawerForm
          title={title()}
          open={isOpen()}
          onClose={() => setIsOpen(false)}
          initialValues={editingRow() || {}}
          onSubmit={handleSubmit}
          loading={submitting()}
          size={formSchema().length > 15 ? 'lg' : 'md'}
        >
          <AutoForm schema={formSchema()} values={editingRow() || {}} />
        </DrawerForm>
      </Show>
    )
  }

  return {
    handleCreate,
    handleEdit,
    handleDelete,
    isOpen,
    editingRow,
    submitting,
    formSchema,
    CrudModals,
  }
}
