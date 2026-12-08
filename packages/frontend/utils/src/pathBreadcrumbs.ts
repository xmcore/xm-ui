export interface PathBreadcrumbItem {
  name: string
  path: string
}

/** 是否为 UNC 网络路径（\\host\... 或 //host/...） */
export function isUncPath(path: string): boolean {
  const t = (path || '').trim()
  return t.startsWith('\\\\') || t.startsWith('//')
}

/** 是否为星码/SMB 网络协议路径（xm-lan:// 或 smb://） */
export function isNetworkShareProtocolPath(path: string): boolean {
  const t = (path || '').trim()
  return t.startsWith('xm-lan://') || t.startsWith('smb://')
}

/** 是否仅指向局域网主机根（尚未选定具体共享目录），例如 \\192.168.1.10 或 smb://192.168.1.10 */
export function isNetworkHostRoot(path: string): boolean {
  const t = (path || '').trim()
  if (!t) return false
  if (t.startsWith('smb://')) {
    const rest = t.slice('smb://'.length).replace(/\/+$/, '')
    return rest.length > 0 && !rest.includes('/')
  }
  if (t.startsWith('xm-lan://')) {
    const rest = t.slice('xm-lan://'.length).replace(/\/+$/, '')
    return rest.length > 0 && !rest.includes('/')
  }
  if (isUncPath(t)) {
    const parts = t.replace(/^[\\/]+/, '').split(/[\\/]+/).filter(Boolean)
    return parts.length === 1
  }
  return false
}

/** 解析本地盘符、POSIX、Windows UNC、smb://、xm-lan:// 与 web-fs:// 路径为面包屑序列 */
export function parsePathBreadcrumbs(
  rawPath: string,
  resolveWebRootLabel?: (rootId: string) => string,
): PathBreadcrumbItem[] {
  const cur = (rawPath || '').trim()
  if (!cur) return []

  if (cur.startsWith('web-fs://')) {
    const parts = cur.slice('web-fs://'.length).split('/').filter(Boolean)
    if (parts.length === 0) return []
    const rootId = parts[0]
    const rootPath = `web-fs://${rootId}`
    const rootName = resolveWebRootLabel?.(rootId) || '本地文件夹'
    const crumbs: PathBreadcrumbItem[] = [{ name: rootName, path: rootPath }]
    let accum = rootPath
    for (let i = 1; i < parts.length; i++) {
      accum += `/${parts[i]}`
      crumbs.push({ name: parts[i], path: accum })
    }
    return crumbs
  }

  if (cur === 'xm-mobile://library') {
    return [{ name: '本机视频', path: cur }]
  }

  if (cur.startsWith('xm-lan://')) {
    const rest = cur.slice('xm-lan://'.length)
    const slashIdx = rest.indexOf('/')
    if (slashIdx < 0) return [{ name: rest, path: cur }]
    const hostPort = rest.slice(0, slashIdx)
    const encoded = rest.slice(slashIdx + 1)
    let decoded = encoded
    try { decoded = decodeURIComponent(encoded) } catch { /* 保持原样 */ }
    const parts = decoded.replace(/\\/g, '/').split('/').filter(Boolean)
    const crumbs: PathBreadcrumbItem[] = []
    let accum = ''
    const sep = decoded.includes('\\') ? '\\' : '/'
    for (let i = 0; i < parts.length; i++) {
      accum = i === 0 ? (decoded.startsWith('/') ? `/${parts[0]}` : parts[0]) : `${accum}${sep}${parts[i]}`
      crumbs.push({
        name: parts[i],
        path: `xm-lan://${hostPort}/${encodeURIComponent(accum)}`,
      })
    }
    return crumbs
  }

  if (cur.startsWith('smb://')) {
    const rest = cur.slice('smb://'.length)
    const parts = rest.split('/').filter(Boolean)
    if (parts.length === 0) return []
    if (parts.length === 1) return [{ name: parts[0], path: `smb://${parts[0]}` }]
    const shareRoot = `smb://${parts[0]}/${parts[1]}`
    const crumbs: PathBreadcrumbItem[] = [{ name: `${parts[0]}\\${parts[1]}`, path: shareRoot }]
    let accum = shareRoot
    for (let i = 2; i < parts.length; i++) {
      accum += `/${parts[i]}`
      crumbs.push({ name: parts[i], path: accum })
    }
    return crumbs
  }

  if (isUncPath(cur)) {
    const parts = cur.replace(/^[\\/]+/, '').split(/[\\/]+/).filter(Boolean)
    if (parts.length === 0) return []
    const crumbs: PathBreadcrumbItem[] = []
    let accum = '\\\\'
    for (let i = 0; i < parts.length; i++) {
      accum += i === 0 ? parts[i] : `\\${parts[i]}`
      crumbs.push({ name: parts[i], path: accum })
    }
    return crumbs
  }

  if (cur.startsWith('/')) {
    const parts = cur.split('/').filter(Boolean)
    const crumbs: PathBreadcrumbItem[] = [{ name: '/', path: '/' }]
    let accum = ''
    for (const part of parts) {
      accum += `/${part}`
      crumbs.push({ name: part, path: accum })
    }
    return crumbs
  }

  const parts = cur.replace(/\\/g, '/').split('/').filter(Boolean)
  const crumbs: PathBreadcrumbItem[] = []
  let accum = ''
  for (const part of parts) {
    accum += `${part}\\`
    crumbs.push({ name: part, path: accum })
  }
  return crumbs
}
