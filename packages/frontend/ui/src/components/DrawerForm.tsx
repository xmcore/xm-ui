import { JSX, Show } from '../utils/solidCompat';
import { Drawer } from './Drawer';
import { Form, createForm } from './Form';
import { Button } from './Button';
export interface DrawerFormProps<T = any> {
  // === 抽屉控制 ===
  title: string
  open: boolean
  onClose: () => void
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full'
  glass?: boolean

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
 * 高阶表单抽屉 (DrawerForm)
 * 打开时 remount Form，initialValues 作挂载种子，避免 props→store 中继。
 */
export function DrawerForm<T = any>(props: DrawerFormProps<T>) {
  return (
    <Show when={props.open}>
      <DrawerFormBody {...props} />
    </Show>
  )
}

function DrawerFormBody<T = any>(props: DrawerFormProps<T>) {
  const [_, formActions] = createForm<T>()

  return (
    <Form form={formActions} initialValues={props.initialValues} validate={props.validate} onSubmit={props.onSubmit}>
      <Drawer
        title={props.title}
        open={true}
        onClose={props.onClose}
        glass={props.glass ?? true}
        width={
          {
            sm: '24rem',
            md: '28rem',
            lg: '36rem',
            xl: '48rem',
            full: '100vw'
          }[props.size || 'md']
        }
        footer={
          <>
            <Button
                variant="ghost"
                onClick={(e: Event) => {
                    e.preventDefault()
                    props.onClose()
                }}
                disabled={props.loading}
            >
              {props.cancelText || '取消'}
            </Button>
            <Button
                variant="primary"
                onClick={() => {
                    void formActions.submit()
                }}
                loading={props.loading}
            >
              {props.submitText || '保存提交'}
            </Button>
          </>
        }
      >
        {props.children}
      </Drawer>
    </Form>
  )
}
