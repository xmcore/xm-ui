import type { TreeNode } from './types'

type LoadChildren = (path: string) => Promise<TreeNode[]>

export async function expandAllSubfolders(
  rootPath: string,
  loadChildren: LoadChildren,
  childrenMap: Map<string, TreeNode[]>,
): Promise<{ expanded: Set<string>; childrenMap: Map<string, TreeNode[]> }> {
  const nextMap = new Map(childrenMap)
  const nextExpanded = new Set<string>()
  const queue: string[] = [rootPath]

  while (queue.length > 0) {
    const path = queue.shift()!
    if (!nextMap.has(path)) {
      const children = await loadChildren(path)
      nextMap.set(path, children)
    }
    nextExpanded.add(path)
    const children = nextMap.get(path) || []
    for (const child of children) {
      queue.push(child.path)
    }
  }
  return { expanded: nextExpanded, childrenMap: nextMap }
}

export function mergeExpandedSet(
  prev: Set<string>,
  subtree: Set<string>,
): Set<string> {
  const next = new Set(prev)
  subtree.forEach((p) => next.add(p))
  return next
}

export function collapseSubtreePaths(rootPath: string, expanded: Set<string>): Set<string> {
  const next = new Set(expanded)
  const winPrefix = `${rootPath}\\`
  const unixPrefix = `${rootPath}/`
  for (const p of next) {
    if (p === rootPath || p.startsWith(winPrefix) || p.startsWith(unixPrefix)) {
      next.delete(p)
    }
  }
  return next
}