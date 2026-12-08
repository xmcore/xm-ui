import { DriveInfo, FileEntry } from './types';
import { parseID3v2Cover, parseMP4Cover } from './audioMetaParser';
import { RootDirectory, saveWebDriveToDB, removeWebDriveFromDB, getAllWebDrivesFromDB } from './webFileSystemDB';
import { djb2Hash, chooseWebDirectoryFallback, listWebDirectoryFallback, scanWebDirectoryTracksFallback, getWebFileFromFallback, getWebFileCoverBlobUrlFallback } from './webFileSystemFallback';

let rootDirs: RootDirectory[] = []
let nextId = 0
let isRestored = false
let restorePromise: Promise<void> | null = null
const globalWebFilePool = new Map<string, File>()

export function registerFilesToGlobalPool(files: File[]) {
    for (const file of files) {
        const name = file.name
        const rel = file.webkitRelativePath || name
        const cleanName = decodeURIComponent(name).trim().toLowerCase().normalize('NFC')
        const baseName = cleanName.substring(0, cleanName.lastIndexOf('.')) || cleanName
        globalWebFilePool.set(name, file)
        globalWebFilePool.set(rel, file)
        globalWebFilePool.set(cleanName, file)
        globalWebFilePool.set(baseName, file)
        if (cleanName.includes(' - ')) {
            const parts = cleanName.split(' - ')
            if (parts[1]) globalWebFilePool.set(parts[1].trim(), file)
            if (parts[0]) globalWebFilePool.set(parts[0].trim(), file)
        }
    }
}

export function findFileInGlobalPool(virtualPathOrName: string): File | null {
    if (globalWebFilePool.size === 0) return null
    const raw = virtualPathOrName.startsWith('web-fs://')
        ? virtualPathOrName.slice('web-fs://'.length).split('/').pop() || ''
        : virtualPathOrName
    const target = decodeURIComponent(raw).trim()
    const clean = target.toLowerCase().normalize('NFC')
    const base = clean.substring(0, clean.lastIndexOf('.')) || clean

    if (globalWebFilePool.has(target)) return globalWebFilePool.get(target)!
    if (globalWebFilePool.has(clean)) return globalWebFilePool.get(clean)!
    if (globalWebFilePool.has(base)) return globalWebFilePool.get(base)!
    for (const [key, file] of globalWebFilePool.entries()) {
        if (key.includes(base) || base.includes(key) || key.endsWith(`/${target}`)) return file
    }
    return null
}

export async function restoreWebDrivesFromDB(): Promise<DriveInfo[]> {
    if (isRestored) return getWebDrives()
    if (restorePromise) { await restorePromise; return getWebDrives() }
    let resolvePromise: () => void
    restorePromise = new Promise((resolve) => { resolvePromise = resolve })
    try {
        const list = await getAllWebDrivesFromDB()
        rootDirs = list
        if (rootDirs.length > 0) nextId = Math.max(...rootDirs.map(d => d.id)) + 1
    } catch (e) {
        console.warn('[webFileSystem] Failed to restore drives:', e)
    }
    isRestored = true
    resolvePromise!()
    restorePromise = null
    return getWebDrives()
}

export async function deleteWebDrive(virtualPath: string) {
    if (!virtualPath.startsWith('web-fs://')) return
    const id = parseInt(virtualPath.slice('web-fs://'.length).split('/')[0], 10)
    if (isNaN(id)) return
    rootDirs = rootDirs.filter(d => d.id !== id)
    await removeWebDriveFromDB(id)
}

export async function chooseWebDirectory(targetRootId?: number): Promise<DriveInfo | null> {
    // 优先尝试现代浏览器标准 File System Access API (Chrome / Edge / Opera)
    if (typeof (window as any).showDirectoryPicker === 'function') {
        try {
            const handle = await (window as any).showDirectoryPicker({ mode: 'read' })
            if (handle) {
                if (!isRestored) await restoreWebDrivesFromDB()
                const id = targetRootId !== undefined ? targetRootId : nextId++
                const name = handle.name || '本地文件夹'
                const existingIdx = rootDirs.findIndex(d => d.id === id)
                if (existingIdx >= 0) rootDirs[existingIdx] = { id, name, handle }
                else rootDirs.push({ id, name, handle })
                await saveWebDriveToDB(id, name, handle)
                return { letter: `W${id}`, label: name, path: `web-fs://${id}` }
            }
        } catch (err: any) {
            if (err?.name === 'AbortError') return null
            console.warn('[webFileSystem] showDirectoryPicker 调用失败，回退到普通文件选择:', err)
        }
    }

    const result = await chooseWebDirectoryFallback()
    if (!result) return null
    if (!isRestored) await restoreWebDrivesFromDB()
    const id = targetRootId !== undefined ? targetRootId : nextId++
    const { files, name } = result
    registerFilesToGlobalPool(files)
    const existingIdx = rootDirs.findIndex(d => d.id === id)
    if (existingIdx >= 0) rootDirs[existingIdx] = { id, name, files }
    else rootDirs.push({ id, name, files })
    await saveWebDriveToDB(id, name, undefined, files)
    return { letter: `W${id}`, label: name, path: `web-fs://${id}` }
}

export function getWebDrives(): DriveInfo[] {
    return rootDirs.map(dir => ({ letter: `W${dir.id}`, label: dir.name, path: `web-fs://${dir.id}` }))
}

export async function registerWebDriveFallback(id: number, name: string, files: File[]): Promise<DriveInfo> {
    registerFilesToGlobalPool(files)
    const existingIndex = rootDirs.findIndex(d => d.id === id)
    if (existingIndex >= 0) rootDirs[existingIndex] = { id, name, files }
    else rootDirs.push({ id, name, files })
    try { await saveWebDriveToDB(id, name, undefined, files) } catch (_) {}
    return { letter: `W${id}`, label: name, path: `web-fs://${id}` }
}

async function locateWebPath(virtualPath: string): Promise<any> {
    if (!isRestored) await restoreWebDrivesFromDB()
    if (!virtualPath.startsWith('web-fs://')) throw new Error('无效虚拟路径: ' + virtualPath)
    const parts = virtualPath.slice('web-fs://'.length).split('/').filter(Boolean)
    if (parts.length === 0) throw new Error('未指定虚拟磁盘索引')
    const rootId = parseInt(parts[0], 10)
    const root = rootDirs.find(d => d.id === rootId) || (rootDirs.length > 0 ? rootDirs[0] : null)
    if (!root) throw new Error(`未找到 ID 为 ${rootId} 的虚拟磁盘`)
    if (root.files) return { isFallback: true, rootId, root }

    const opts = { mode: 'read' as const }
    try {
        if (!root.handle || (await root.handle.queryPermission(opts)) !== 'granted') {
            throw new Error(`需要重新授权访问 "${root.name}" 文件夹以开始播放。`)
        }
    } catch (_) {
        throw new Error(`需要重新授权访问 "${root.name}" 文件夹以开始播放。`)
    }

    let currentHandle = root.handle
    if (parts.length === 1) return { parentHandle: currentHandle, name: root.name, isRoot: true }
    for (let i = 1; i < parts.length - 1; i++) currentHandle = await currentHandle.getDirectoryHandle(parts[i])
    return { parentHandle: currentHandle, name: parts[parts.length - 1], isRoot: false }
}

const VIDEO_EXTS = new Set(['mp4', 'mkv', 'avi', 'mov', 'flv', 'wmv', 'webm', 'm4v', 'ts', 'mpg', 'mpeg', 'm2ts', 'rmvb', 'rm', 'vob', '3gp', 'f4v', 'ogv'])

function formatSize(b: number): string {
    const KB = 1024, MB = 1048576, GB = 1073741824
    if (b >= GB) return `${(b / GB).toFixed(1)} GB`
    if (b >= MB) return `${(b / MB).toFixed(1)} MB`
    return `${Math.round(b / KB)} KB`
}

export async function listWebDirectory(virtualPath: string): Promise<FileEntry[]> {
    try {
        const location = await locateWebPath(virtualPath)
        if (location.isFallback) return listWebDirectoryFallback(virtualPath, location.root.name, location.root.files || [])
        const { parentHandle, name, isRoot } = location
        const targetHandle = isRoot ? parentHandle : await parentHandle.getDirectoryHandle(name)
        const entries: FileEntry[] = []
        for await (const entry of targetHandle.values()) {
            const isDir = entry.kind === 'directory'
            const ext = entry.name.split('.').pop()?.toLowerCase() || ''
            const isVideo = !isDir && VIDEO_EXTS.has(ext)
            if (isDir || isVideo) {
                let sizeBytes = 0, sizeDisplay = '', modified = 0
                if (!isDir) {
                    try {
                        const file = await (entry as FileSystemFileHandle).getFile()
                        sizeBytes = file.size
                        sizeDisplay = formatSize(sizeBytes)
                        modified = Math.floor(file.lastModified / 1000)
                    } catch {}
                }
                entries.push({
                    name: entry.name,
                    path: `${virtualPath.replace(/\/$/, '')}/${entry.name}`,
                    is_dir: isDir,
                    size_bytes: sizeBytes,
                    size_display: sizeDisplay,
                    extension: ext,
                    is_video: isVideo,
                    modified,
                })
            }
        }
        return entries.sort((a, b) => {
            if (a.is_dir !== b.is_dir) return a.is_dir ? -1 : 1
            return a.name.localeCompare(b.name, 'zh-CN')
        })
    } catch (_) { return [] }
}

export async function scanWebDirectoryTracks(virtualPath: string): Promise<any[]> {
    const tracks: any[] = []
    const SUPPORTED_EXTS = ["mp3", "flac", "ape", "wav", "aac", "ogg", "m4a", "wma"]
    try {
        const location = await locateWebPath(virtualPath)
        if (location.isFallback) return scanWebDirectoryTracksFallback(virtualPath, location.rootId, location.root.name, location.root.files || [])
        const { parentHandle, name, isRoot } = location
        const targetHandle = isRoot ? parentHandle : await parentHandle.getDirectoryHandle(name)
        async function traverse(currentPath: string, handle: FileSystemDirectoryHandle) {
            for await (const entry of handle.values()) {
                if (entry.kind === 'file') {
                    const ext = entry.name.split('.').pop()?.toLowerCase() || ''
                    if (SUPPORTED_EXTS.includes(ext)) {
                        const filePath = `${currentPath.replace(/\/$/, '')}/${entry.name}`
                        tracks.push({ id: `web-${djb2Hash(filePath)}`, title: entry.name.substring(0, entry.name.lastIndexOf('.')) || entry.name, artist: '本地音乐', album: handle.name || '未知专辑', duration: 180, filePath, format: ext.toUpperCase(), bitrate: 320 })
                    }
                } else if (entry.kind === 'directory') {
                    await traverse(`${currentPath.replace(/\/$/, '')}/${entry.name}`, entry).catch(() => {})
                }
            }
        }
        await traverse(virtualPath, targetHandle)
    } catch (_) {}
    return tracks
}

let tempWebFile: File | null = null

export function setTempWebFile(file: File): string {
    tempWebFile = file
    return 'web-fs://temp-file'
}

export async function getWebFile(virtualPath: string): Promise<File> {
    if (virtualPath === 'web-fs://temp-file') {
        if (!tempWebFile) throw new Error('未找到临时视频文件')
        return tempWebFile
    }
    const fastFile = findFileInGlobalPool(virtualPath)
    if (fastFile) return fastFile
    try {
        const location = await locateWebPath(virtualPath)
        if (location.isFallback) return getWebFileFromFallback(virtualPath, location.root.files || [])
        const { parentHandle, name, isRoot } = location
        if (isRoot) throw new Error('根目录不能作为视频文件读取')
        const fileHandle = await parentHandle.getFileHandle(name)
        return await fileHandle.getFile()
    } catch (err) {
        for (const dir of rootDirs) {
            if (dir.files && dir.files.length > 0) {
                try {
                    const fallbackFile = getWebFileFromFallback(virtualPath, dir.files)
                    if (fallbackFile) return fallbackFile
                } catch (_) {}
            }
        }
        throw err
    }
}

export async function getWebFileBlobUrl(virtualPath: string): Promise<string> {
    return URL.createObjectURL(await getWebFile(virtualPath))
}

export async function getWebFileCoverBlobUrl(virtualPath: string): Promise<string | null> {
    try {
        const location = await locateWebPath(virtualPath)
        if (location.isFallback) return getWebFileCoverBlobUrlFallback(getWebFileFromFallback(virtualPath, location.root.files || []))
        const { parentHandle, name, isRoot } = location
        if (isRoot) return null
        const file = await (await parentHandle.getFileHandle(name)).getFile()
        const ext = name.split('.').pop()?.toLowerCase() || ''
        let blob: Blob | null = null
        if (ext === 'mp3') {
            blob = parseID3v2Cover(await file.slice(0, 1024 * 1024).arrayBuffer())
        } else if (ext === 'm4a' || ext === 'mp4') {
            blob = parseMP4Cover(await file.slice(0, 5 * 1024 * 1024).arrayBuffer())
        }
        if (blob) return URL.createObjectURL(blob)
    } catch (_) {}
    return null
}

export async function requestWebDrivePermission(virtualPath: string): Promise<boolean> {
    if (!isRestored) await restoreWebDrivesFromDB()
    try {
        if (!virtualPath.startsWith('web-fs://')) return false
        const parts = virtualPath.slice('web-fs://'.length).split('/').filter(Boolean)
        if (parts.length === 0) return false
        const rootId = parseInt(parts[0], 10)
        const root = rootDirs.find(d => d.id === rootId) || (rootDirs.length > 0 ? rootDirs[0] : null)
        if (!root || (root.files && root.files.length > 0)) return true
        if (!root.handle) return false
        const opts = { mode: 'read' as const }
        const status = await root.handle.requestPermission(opts)
        return status === 'granted'
    } catch (e) {
        console.warn('[webFileSystem] 手势授权申请失败:', e)
        return false
    }
}
