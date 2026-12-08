import { onCleanup, createTrackedEffect } from '../../utils/solidCompat'
import {
  loadBrowseGlobal,
  saveBrowseGlobal,
  type BrowseViewGlobalState,
} from '../../utils/browseViewPersist'
import type { TreeNode } from './types'

export interface FolderTreePersistDeps {
  persistKey?: string
  loadChildren: (path: string) => Promise<TreeNode[]>
  getExpanded: () => Set<string>
  setExpanded: (next: Set<string>) => void
  getChildrenMap: () => Map<string, TreeNode[]>
  setChildrenMap: (next: Map<string, TreeNode[]>) => void
  getSelected: () => string
  setSelected: (path: string) => void
}

export function useFolderTreePersist(deps: FolderTreePersistDeps) {
  let scrollEl: HTMLDivElement | undefined
  let scrollTimer: ReturnType<typeof setTimeout> | undefined
  let hydrated = false

  const key = () => deps.persistKey

  function persistSnapshot(immediate = false) {
    const k = key()
    if (!k) return
    const patch: Partial<BrowseViewGlobalState> = {
      treeSelectedPath: deps.getSelected(),
      treeExpandedPaths: [...deps.getExpanded()],
      treeScrollTop: scrollEl?.scrollTop ?? 0,
    }
    saveBrowseGlobal(k, patch, immediate)
  }

  async function hydrateExpanded(paths: string[]) {
    if (!paths.length) return
    const sorted = [...paths].sort(
      (a, b) => a.split(/[\\/]/).length - b.split(/[\\/]/).length,
    )
    const nextMap = new Map(deps.getChildrenMap())
    const nextExp = new Set(deps.getExpanded())
    for (const p of sorted) {
      nextExp.add(p)
      if (!nextMap.has(p)) {
        const children = await deps.loadChildren(p)
        nextMap.set(p, children)
      }
    }
    deps.setChildrenMap(nextMap)
    deps.setExpanded(nextExp)
  }

  async function restoreFromStorage() {
    const k = key()
    if (!k || hydrated) return
    hydrated = true
    const snap = loadBrowseGlobal(k)
    if (!snap) return
    if (snap.treeExpandedPaths?.length) {
      await hydrateExpanded(snap.treeExpandedPaths)
    }
    const sel = snap.treeSelectedPath || snap.lastDirPath
    if (sel) {
      deps.setSelected(sel)
    }
    const top = snap.treeScrollTop ?? 0
    if (top > 0 && scrollEl) {
      requestAnimationFrame(() => {
        if (scrollEl) scrollEl.scrollTop = top
      })
    }
  }

  const setScrollContainer = (el: HTMLDivElement | undefined) => {
    scrollEl = el
    if (!el || !key()) return
    const snap = loadBrowseGlobal(key()!)
    const top = snap?.treeScrollTop ?? 0
    if (top > 0) {
      requestAnimationFrame(() => {
        if (scrollEl) scrollEl.scrollTop = top
      })
    }
  }

  const onScroll = () => {
    const k = key()
    if (!k) return
    if (scrollTimer) clearTimeout(scrollTimer)
    scrollTimer = setTimeout(() => persistSnapshot(false), 100)
  }

  createTrackedEffect(() => {
    if (!key()) return
    deps.getExpanded()
    deps.getSelected()
    persistSnapshot(false)
  })

  onCleanup(() => {
    if (scrollTimer) clearTimeout(scrollTimer)
    persistSnapshot(true)
  })

  return {
    setScrollContainer,
    onScroll,
    restoreFromStorage,
    persistSnapshot,
  }
}