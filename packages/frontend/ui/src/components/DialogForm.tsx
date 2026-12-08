import { JSX, Show } from '../utils/solidCompat';
import { Dialog } from './Dialog';
import { Form, createForm } from './Form';
import { Button } from './Button';
export interface DialogFormProps<T = any> {
  // === 弹窗控制 ===
  title: string
  open: boolean
  onClose: () => void
  /** 弹窗宽度，默认 'md' */
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full'

  // === 表单控制 ===
  initialValues?: Partial<T>
  validate?: import('./Form').Validator<T>
  onSubmit: (values: T) => void | Promise<void>
  loading?: boolean
  submitText?: string
  cancelText?: string

  // === 表单内容域 ===
  children: JSX.Element
}

/**
 * 高阶表单弹窗 (DialogForm)
 * 打开时 remount Form，initialValues 作挂载种子，避免 props→store 中继。
 */
export function DialogForm<T = any>(props: DialogFormProps<T>) {
  return (
    <Show when={props.open}>
      <DialogFormBody {...props} />
    </Show>
  )
}

function DialogFormBody<T = any>(props: DialogFormProps<T>) {
  const [_, formActions] = createForm<T>()

  return (
    <Form form={formActions} initialValues={props.initialValues} validate={props.validate} onSubmit={props.onSubmit}>
      <Dialog
        title={props.title}
        open={true}
        onClose={props.onClose}
        size={props.size || 'md'}
        footer={
          <>
            <Button
                variant="ghost"
                onClick={(e: Event) => {
                    e.preventDefault()
                    props.onClose()
                }}
                disabled={props.loading}
                class="!rounded-full px-6"
            >
              {props.cancelText || '取消'}
            </Button>
            <Button
                variant="primary"
                onClick={() => {
                    void formActions.submit()
                }}
                loading={props.loading}
                class="!rounded-full px-8 shadow-md -brand-10 transition-all active:scale-95"
            >
              {props.submitText || '保存提交'}
            </Button>
          </>
        }
      >
        {props.children}
      </Dialog>
    </Form>
  )
}
