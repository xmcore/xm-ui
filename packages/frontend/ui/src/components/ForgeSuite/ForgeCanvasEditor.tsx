/**
 * 通用低代码 Schema 编排画布 (ForgeCanvasEditor)
 * 纯 Schema 驱动：支持组件节点预览、选中、上下移动、删除气泡确认与属性编辑
 */
import { createMemo, For, Show, type JSX } from 'solid-js'
import { Button } from '../Button'
import { IconButton } from '../IconButton'
import { Empty } from '../Empty'
import { Input } from '../Input'
import { Tag } from '../Tag'

export interface ForgeCanvasNode {
  id: string
  type: string
  label: string
  category?: string
  props: Record<string, any>
}

export interface ForgeCanvasEditorProps {
  /** 页面标题 */
  pageTitle?: string
  /** 当前画布节点列表 */
  nodes: ForgeCanvasNode[]
  /** 当前选中节点 ID */
  selectedId?: string | null
  /** 选中节点回调 */
  onSelect?: (id: string) => void
  /** 节点列表变更回调 */
  onChange?: (nodes: ForgeCanvasNode[]) => void
  /** 自定义节点渲染器（可选） */
  renderNode?: (node: ForgeCanvasNode, selected: boolean) => JSX.Element
  /** 空态快捷动作插槽 */
  emptyAction?: JSX.Element
  class?: string
}

export function ForgeCanvasEditor(props: ForgeCanvasEditorProps) {
  const selectedNode = createMemo(
    () => props.nodes.find((n) => n.id === props.selectedId) ?? null,
  )

  const moveNode = (index: number, delta: -1 | 1) => {
    const target = index + delta
    if (target < 0 || target >= props.nodes.length) return
    const next = [...props.nodes]
    const [removed] = next.splice(index, 1)
    next.splice(target, 0, removed)
    props.onChange?.(next)
  }

  const removeNode = (id: string) => {
    props.onChange?.(props.nodes.filter((n) => n.id !== id))
  }

  const updateNodeProp = (key: string, val: string) => {
    const cur = selectedNode()
    if (!cur) return
    props.onChange?.(
      props.nodes.map((n) =>
        n.id === cur.id ? { ...n, props: { ...n.props, [key]: val } } : n,
      ),
    )
  }

  return (
    <div class={['grid grid-cols-1 lg:grid-cols-3 gap-4', props.class]}>
      {/* 画布主预览区 */}
      <div class="lg:col-span-2 bg-white border border-gray-200 rounded-xl p-4 flex flex-col gap-3">
        <div class="flex items-center justify-between pb-2 border-b border-gray-100">
          <div class="flex items-center gap-2">
            <span class="i-carbon-model text-[var(--brand)]" />
            <span class="text-xs font-bold text-gray-900">
              {props.pageTitle ?? '可视化画布'}
            </span>
          </div>
          <Tag size="xs" type="neutral">
            {props.nodes.length} 个组件
          </Tag>
        </div>

        <Show
          when={props.nodes.length > 0}
          fallback={
            <div class="py-10 flex flex-col items-center justify-center gap-3">
              <Empty description="画布暂无组件，请从零件库添加或由 AI 生成" />
              <Show when={props.emptyAction}>{props.emptyAction}</Show>
            </div>
          }
        >
          <div class="flex flex-col gap-2">
            <For keyed={false} each={props.nodes}>
              {(node, index) => {
                const isSelected = () => props.selectedId === node().id
                return (
                  <div
                    onClick={() => props.onSelect?.(node().id)}
                    class={[
                      'p-3 rounded-lg border transition-colors cursor-pointer flex items-center justify-between gap-3',
                      isSelected()
                        ? 'border-[var(--brand)] bg-[var(--brand-10)]'
                        : 'border-gray-200 bg-gray-50 hover:border-gray-300',
                    ]}
                  >
                    <div class="min-w-0 flex-1">
                      <Show
                        when={props.renderNode}
                        fallback={
                          <div class="flex items-center gap-2">
                            <Tag size="xs" type={isSelected() ? 'brand' : 'neutral'}>
                              {node().type}
                            </Tag>
                            <span class="text-xs font-medium text-gray-900 truncate">
                              {node().label}
                            </span>
                          </div>
                        }
                      >
                        {(renderer) => renderer()(node(), isSelected())}
                      </Show>
                    </div>

                    <div
                      class="flex items-center gap-1 shrink-0"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <IconButton
                        size="sm"
                        variant="ghost"
                        icon="i-carbon-arrow-up"
                        disabled={index === 0}
                        onClick={() => moveNode(index, -1)}
                      />
                      <IconButton
                        size="sm"
                        variant="ghost"
                        icon="i-carbon-arrow-down"
                        disabled={index === props.nodes.length - 1}
                        onClick={() => moveNode(index, 1)}
                      />
                      <IconButton
                        size="sm"
                        variant="ghost"
                        icon="i-carbon-trash-can"
                        confirmTitle="确定移除该画布组件吗？"
                        confirmOkVariant="danger"
                        onConfirm={() => removeNode(node().id)}
                      />
                    </div>
                  </div>
                )
              }}
            </For>
          </div>
        </Show>
      </div>

      {/* 属性检查器 */}
      <div class="bg-white border border-gray-200 rounded-xl p-4 flex flex-col gap-3">
        <div class="flex items-center gap-2 pb-2 border-b border-gray-100">
          <span class="i-carbon-settings-adjust text-[var(--brand)]" />
          <span class="text-xs font-bold text-gray-900">属性检查器</span>
        </div>

        <Show
          when={selectedNode()}
          fallback={
            <div class="py-8 text-center text-xs text-gray-400">
              点击左侧画布中的任意组件以编辑属性
            </div>
          }
        >
          {(node) => (
            <div class="flex flex-col gap-3">
              <div class="text-[11px] text-gray-500">
                当前选中：<span class="font-semibold text-gray-900">{node().label}</span>
              </div>
              <For keyed={false} each={Object.entries(node().props)}>
                {(entry) => (
                  <Input
                    size="sm"
                    label={entry()[0]}
                    value={String(entry()[1] ?? '')}
                    onInput={(e) => updateNodeProp(entry()[0], e.currentTarget.value)}
                  />
                )}
              </For>
              <Show when={Object.keys(node().props).length === 0}>
                <div class="text-xs text-gray-400">该组件暂无可编辑的文本属性</div>
              </Show>
              <Button
                size="sm"
                variant="outline"
                confirmTitle="确定删除当前选中组件吗？"
                confirmOkVariant="danger"
                onConfirm={() => removeNode(node().id)}
              >
                删除组件
              </Button>
            </div>
          )}
        </Show>
      </div>
    </div>
  )
}
