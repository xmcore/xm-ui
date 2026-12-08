import { FileEntry } from './types';
import { parseID3v2Cover, parseMP4Cover } from './audioMetaParser';
// 简单字符串哈希算法用于生成唯一 ID
export function djb2Hash(s: string): string {
    let h = 5381
    for (let i = 0; i < s.length; i++) {
        h = (h * 33) ^ s.charCodeAt(i)
    }
    return (h >>> 0).toString(16)
}

export function chooseWebDirectoryFallback(): Promise<{ files: File[], name: string } | null> {
    return new Promise((resolve) => {
        let settled = false
        const input = document.createElement('input')
        input.type = 'file'
        input.accept = 'video/*,audio/*,.mp4,.mkv,.avi,.mov,.flv,.wmv,.webm,.m4v,.ts,.mp3,.flac,.wav,.ogg,.m4a'
        
        const isAndroid = /Android/i.test(navigator.userAgent)
        if (!isAndroid) {
            const customInput = input as any
            customInput.webkitdirectory = true
            customInput.directory = true
        }
        
        input.multiple = true
        input.style.position = 'fixed'
        input.style.top = '-9999px'
        input.style.left = '-9999px'
        input.style.opacity = '0'
        document.body.appendChild(input)

        const cleanup = () => {
            if (!settled) {
                settled = true
                try {
                    if (input.parentNode) document.body.removeChild(input)
                } catch {}
            }
        }

        input.onchange = () => {
            const files = Array.from(input.files || [])
            cleanup()
            if (files.length === 0) {
                resolve(null)
                return
            }

            let name = '本地文件夹'
            const firstFile = files[0]
            if (firstFile && firstFile.webkitRelativePath) {
                const parts = firstFile.webkitRelativePath.split('/')
                if (parts.length > 0 && parts[0]) {
                    name = parts[0]
                }
            }
            resolve({ files, name })
        }

        input.oncancel = () => {
            cleanup()
            resolve(null)
        }

        // 绑定 window focus 兜底（针对不支持 oncancel 的旧浏览器取消操作）
        const onWindowFocus = () => {
            window.removeEventListener('focus', onWindowFocus)
            setTimeout(() => {
                if (!settled && (!input.files || input.files.length === 0)) {
                    cleanup()
                    resolve(null)
                }
            }, 300)
        }
        window.addEventListener('focus', onWindowFocus)

        // 必须直接同步触发以保有用户手势 (User Gesture) 上下文，严防浏览器拦截弹出
        input.click()
    })
}

export function listWebDirectoryFallback(virtualPath: string, rootName: string, files: File[]): FileEntry[] {
    const pathPart = virtualPath.slice('web-fs://'.length)
    const parts = pathPart.split('/').filter(Boolean)
    
    let relativePrefix = ''
    if (parts.length > 1) {
        const subParts = parts.slice(1)
        relativePrefix = rootName + '/' + subParts.join('/')
    } else {
        relativePrefix = rootName
    }
    
    const entries: FileEntry[] = []
    const subDirNames = new Set<string>()
    const directFiles: File[] = []
    
    for (const file of files) {
        const relPath = file.webkitRelativePath || `${rootName}/${file.name}`
        if (relPath.startsWith(relativePrefix + '/')) {
            const remain = relPath.slice(relativePrefix.length + 1)
            const subParts = remain.split('/')
            if (subParts.length > 1 && subParts[0]) {
                subDirNames.add(subParts[0])
            } else if (subParts.length === 1 && subParts[0]) {
                directFiles.push(file)
            }
        }
    }
    
    for (const dirName of subDirNames) {
        const childPath = `${virtualPath.replace(/\/$/, '')}/${dirName}`
        entries.push({
            name: dirName,
            path: childPath,
            is_dir: true,
            size_bytes: 0,
            size_display: '',
            extension: '',
            is_video: false
        })
    }

    const VIDEO_EXTS = new Set(['mp4', 'mkv', 'avi', 'mov', 'flv', 'wmv', 'webm', 'm4v', 'ts', 'mpg', 'mpeg', 'm2ts', 'rmvb', 'rm', 'vob', '3gp', 'f4v', 'ogv'])
    for (const file of directFiles) {
        const ext = file.name.split('.').pop()?.toLowerCase() || ''
        if (VIDEO_EXTS.has(ext)) {
            const childPath = `${virtualPath.replace(/\/$/, '')}/${file.name}`
            const sizeBytes = file.size
            const KB = 1024, MB = 1048576, GB = 1073741824
            const sizeDisplay = sizeBytes >= GB ? `${(sizeBytes / GB).toFixed(1)} GB` : sizeBytes >= MB ? `${(sizeBytes / MB).toFixed(1)} MB` : `${Math.round(sizeBytes / KB)} KB`
            entries.push({
                name: file.name,
                path: childPath,
                is_dir: false,
                size_bytes: sizeBytes,
                size_display: sizeDisplay,
                extension: ext,
                is_video: true,
                modified: Math.floor(file.lastModified / 1000)
            })
        }
    }

    entries.sort((a, b) => {
        if (a.is_dir !== b.is_dir) return a.is_dir ? -1 : 1
        return a.name.localeCompare(b.name, 'zh-CN')
    })
    return entries
}

export function scanWebDirectoryTracksFallback(virtualPath: string, rootId: number, rootName: string, files: File[]): any[] {
    const tracks: any[] = []
    const SUPPORTED_EXTS = ["mp3", "flac", "ape", "wav", "aac", "ogg", "m4a", "wma"]
    
    const pathPart = virtualPath.slice('web-fs://'.length)
    const parts = pathPart.split('/').filter(Boolean)
    let relativePrefix = ''
    if (parts.length > 1) {
        const subParts = parts.slice(1)
        relativePrefix = rootName + '/' + subParts.join('/')
    } else {
        relativePrefix = rootName
    }
    
    for (const file of files) {
        const relPath = file.webkitRelativePath || `${rootName}/${file.name}`
        if (relPath === relativePrefix || relPath.startsWith(relativePrefix + '/')) {
            const ext = file.name.split('.').pop()?.toLowerCase() || ''
            if (SUPPORTED_EXTS.includes(ext)) {
                const filePath = `web-fs://${rootId}/${relPath}`
                const id = `web-${djb2Hash(filePath)}`
                const rawName = file.name.substring(0, file.name.lastIndexOf('.')) || file.name
                let parsedTitle = rawName
                let parsedArtist = '未知歌手'

                // 智能提取 "歌手 - 歌曲名" 格式
                if (rawName.includes(' - ')) {
                    const parts = rawName.split(' - ')
                    if (parts.length >= 2) {
                        parsedArtist = parts[0].trim() || '未知歌手'
                        parsedTitle = parts.slice(1).join(' - ').trim() || rawName
                    }
                }
                
                tracks.push({
                    id,
                    title: parsedTitle,
                    artist: parsedArtist,
                    album: rootName || '未知专辑',
                    duration: 180, // 默认 180 秒 (3分钟)
                    filePath,
                    format: ext.toUpperCase(),
                    bitrate: 320
                })
            }
        }
    }
    return tracks
}

export function getWebFileFromFallback(virtualPath: string, files: File[]): File {
    const pathPart = virtualPath.slice('web-fs://'.length)
    const parts = pathPart.split('/')
    const relativePath = parts.slice(1).join('/')
    const rootName = parts[1] || '本地音乐文件夹'
    const targetFileName = decodeURIComponent(parts[parts.length - 1] || '').trim()
    const cleanTarget = targetFileName.toLowerCase().normalize('NFC')
    const targetBaseName = cleanTarget.substring(0, cleanTarget.lastIndexOf('.')) || cleanTarget
    
    // 1. 精确相对路径比对
    let file = files.find(f => {
        const rel = f.webkitRelativePath || `${rootName}/${f.name}`
        return rel === relativePath || rel.endsWith(`/${targetFileName}`)
    })
    
    // 2. 精确文件名比对 (包含 URL 解码)
    if (!file) {
        file = files.find(f => f.name === targetFileName || decodeURIComponent(f.name).trim() === targetFileName)
    }
    
    // 3. 忽略大小写与 Unicode 规范化比对
    if (!file) {
        file = files.find(f => {
            const curName = f.name.toLowerCase().normalize('NFC').trim()
            return curName === cleanTarget || decodeURIComponent(curName) === cleanTarget
        })
    }
    
    // 4. 忽略扩展名与模糊前缀比对
    if (!file) {
        file = files.find(f => {
            const curName = f.name.toLowerCase().normalize('NFC').trim()
            const curBase = curName.substring(0, curName.lastIndexOf('.')) || curName
            return curBase === targetBaseName || curName.includes(targetBaseName) || targetBaseName.includes(curBase)
        })
    }
    
    if (!file) {
        throw new Error(`未在本地磁盘中找到文件: ${targetFileName || relativePath}`)
    }
    return file
}

export async function getWebFileCoverBlobUrlFallback(file: File): Promise<string | null> {
    const ext = file.name.split('.').pop()?.toLowerCase() || ''
    let buffer: ArrayBuffer
    let blob: Blob | null = null
    
    if (ext === 'mp3') {
        const slice = file.slice(0, 1024 * 1024)
        buffer = await slice.arrayBuffer()
        blob = parseID3v2Cover(buffer)
    } else if (ext === 'm4a' || ext === 'mp4') {
        const slice = file.slice(0, 5 * 1024 * 1024)
        buffer = await slice.arrayBuffer()
        blob = parseMP4Cover(buffer)
    }
    
    if (blob) {
        return URL.createObjectURL(blob)
    }
    return null
}
