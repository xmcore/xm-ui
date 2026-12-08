/** TreeView 与 FlowCanvas 的已发布类型声明（由 common.d.ts 聚合） */

import type { JSX } from 'solid-js'

export interface TreeNode {
  key: string
  label: string
  icon?: string | JSX.Element
  badge?: number | string | JSX.Element
  children?: TreeNode[]
  defaultExpanded?: boolean
  color?: string
  raw?: any
}

export declare const TreeView: (props: {
  nodes: TreeNode[]
  selectedKey?: string
  onSelect?: (key: string, node: TreeNode) => void
  onExpand?: (key: string, expanded: boolean) => void
  class?: string
  indent?: number
  onlySelectLeaf?: boolean
  centered?: boolean
  actionRender?: (node: TreeNode) => JSX.Element
  onNodeDragOver?: (node: TreeNode, e: DragEvent) => void
  onNodeDragLeave?: (node: TreeNode, e: DragEvent) => void
  onNodeDrop?: (node: TreeNode, e: DragEvent) => void
}) => JSX.Element

export interface FlowAnchor {
  id: string
  x: number
  y: number
}

export interface FlowLink {
  id: string
  from: FlowAnchor
  to: FlowAnchor
  active?: boolean
  label?: string
}

export declare const FlowCanvas: (props: {
  links: FlowLink[]
  height?: number | string
  linkWidth?: number
  animated?: boolean
  emptySlot?: JSX.Element
  class?: string
}) => JSX.Element

export declare function buildBezierPath(from: FlowAnchor, to: FlowAnchor): string
export declare function pathMidpoint(from: FlowAnchor, to: FlowAnchor): { x: number; y: number }
