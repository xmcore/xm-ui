import { createMemo, Accessor } from '../../utils/solidCompat';
import { TreeNode } from '../TreeView';
export function findNodePath(nodes: TreeNode[], key: string): TreeNode[] | undefined {
  for (const node of nodes) {
    if (node.key === key) return [node]
    if (node.children) {
      const subPath = findNodePath(node.children, key)
      if (subPath) return [node, ...subPath]
    }
  }
  return undefined
}

export function useTreeSelectSearch(nodes: Accessor<TreeNode[]>, searchQuery: Accessor<string>) {
  return createMemo(() => {
    const query = searchQuery().trim().toLowerCase()
    if (!query) return nodes()

    const filter = (list: TreeNode[]): TreeNode[] => {
      const result: TreeNode[] = []
      for (const node of list) {
        const matchSelf = node.label.toLowerCase().includes(query)
        let filteredChildren: TreeNode[] = []
        if (node.children) {
          filteredChildren = filter(node.children)
        }
        if (matchSelf || filteredChildren.length > 0) {
          result.push({
            ...node,
            defaultExpanded: true,
            children: node.children ? filteredChildren : undefined
          })
        }
      }
      return result
    }
    return filter(nodes())
  })
}
