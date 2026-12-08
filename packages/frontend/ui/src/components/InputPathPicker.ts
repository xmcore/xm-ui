/**
 * InputPathPicker — Input 组件的物理路径选择辅助逻辑
 *
 * 兼容三端：
 *   - PyWebview 壳：通过 pywebview.api 调用原生文件/目录选择弹窗
 *   - Tauri 壳：优先通过 pick_directory_custom / @tauri-apps/plugin-dialog / 原生静默 PowerShell STA 弹窗选择真实物理路径
 *   - Web 浏览器 / Dev 模式：支持 showDirectoryPicker 路径智能交互
 */

import { isTauri, isAndroid } from '@xmcore/utils'
import { chooseWebDirectory } from './FolderTree/webFileSystem'

function encodeUtf16LeBase64(script: string): string {
  const bytes = new Uint8Array(script.length * 2)
  for (let i = 0; i < script.length; i++) {
    const code = script.charCodeAt(i)
    bytes[i * 2] = code & 0xff
    bytes[i * 2 + 1] = (code >> 8) & 0xff
  }
  let binary = ''
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i])
  }
  return btoa(binary)
}

function decodeBase64Utf8(b64: string): string | null {
  const clean = b64.trim()
  if (!clean) return null
  try {
    const binary = atob(clean)
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0))
    const decoded = new TextDecoder('utf-8').decode(bytes).trim()
    return decoded ? decoded.replace(/\\/g, '/') : null
  } catch {
    return null
  }
}

/**
 * 打开系统文件/目录选择对话框，返回用户选择的路径字符串，未选择或按取消时返回 null
 */
export async function openNativePathPicker(isDir: boolean, _defaultPath = ''): Promise<string | null> {
  const win = typeof window !== 'undefined' ? (window as any) : null
  const hasTauriInvoke =
    typeof win?.__TAURI_INTERNALS__?.invoke === 'function' ||
    typeof win?.__TAURI_INTERNALS__?.ipc === 'function' ||
    typeof win?.__TAURI__?.invoke === 'function' ||
    typeof win?.__TAURI__?.core?.invoke === 'function'

  const isRealTauri = isTauri() && hasTauriInvoke

  if (isRealTauri) {
    // Android / iOS：Rust 无 FolderBrowser，直接走 Tauri dialog 插件（生态统一口径）
    if (isAndroid() || (typeof navigator !== 'undefined' && /iPhone|iPad|iPod/i.test(navigator.userAgent))) {
      try {
        const dialogMod = await import('@tauri-apps/plugin-dialog')
        if (dialogMod?.open) {
          const selected = await dialogMod.open({
            directory: isDir,
            multiple: false,
            title: isDir ? '选择本地文件夹' : '选择本地文件',
          })
          if (typeof selected === 'string') return selected.replace(/\\/g, '/')
          if (Array.isArray(selected) && selected.length > 0 && typeof selected[0] === 'string') {
            return selected[0].replace(/\\/g, '/')
          }
        }
      } catch {
        /* fallback */
      }
      try {
        const { invoke } = await import('@tauri-apps/api/core')
        const selected = await invoke<string | null>('plugin:dialog|open', {
          options: { directory: isDir, multiple: false, title: isDir ? '选择本地文件夹' : '选择本地文件' },
        })
        if (selected) return selected.replace(/\\/g, '/')
      } catch {
        /* fallback */
      }
      return null
    }

    // 方式 A：桌面端优先 xm-core pick_directory_custom / pick_file_custom
    try {
      const { invoke } = await import('@tauri-apps/api/core')
      const cmd = isDir ? 'pick_directory_custom' : 'pick_file_custom'
      const selected = await invoke<string | null>(cmd, {
        title: isDir ? '选择本地文件夹' : '选择本地文件',
      })
      if (typeof selected === 'string' && selected) {
        return selected.replace(/\\/g, '/')
      }
      if (selected === null) {
        return null
      }
    } catch {
      // 自动静默降级至下一级原生通道
    }

    // 方式 B：尝试 @tauri-apps/plugin-dialog
    try {
      const dialogMod = await import('@tauri-apps/plugin-dialog')
      if (dialogMod && typeof dialogMod.open === 'function') {
        const selected = await dialogMod.open({
          directory: isDir,
          multiple: false,
          title: isDir ? '选择工作区物理文件夹' : '选择工作区物理文件',
        })
        if (typeof selected === 'string') return selected.replace(/\\/g, '/')
        if (Array.isArray(selected) && selected.length > 0 && typeof selected[0] === 'string') {
          return selected[0].replace(/\\/g, '/')
        }
        return null
      }
    } catch {
      // 自动静默降级至下一级原生通道
    }

    // 方式 C：通过 invoke 直接调用 Rust 侧 tauri-plugin-dialog 命令
    try {
      const { invoke } = await import('@tauri-apps/api/core')
      const selected: string | null = await invoke('plugin:dialog|open', {
        options: { directory: isDir, multiple: false },
      })
      if (selected) return selected.replace(/\\/g, '/')
      return null
    } catch {
      // 自动静默降级至下一级原生通道
    }

    // 方式 D：若热更新期间上述命令尚未重载，通过已就绪的静默终端管道 (-EncodedCommand) 唤起 Windows 原生对话框
    try {
      const { invoke } = await import('@tauri-apps/api/core')
      const rawPs = isDir
        ? `[System.Reflection.Assembly]::LoadWithPartialName('System.Windows.Forms') | Out-Null; $d = New-Object System.Windows.Forms.FolderBrowserDialog; $d.Description = '选择工作区物理文件夹'; $d.ShowNewFolderButton = $true; if ($d.ShowDialog() -eq [System.Windows.Forms.DialogResult]::OK) { [Console]::Out.Write([System.Convert]::ToBase64String([System.Text.Encoding]::UTF8.GetBytes($d.SelectedPath))) }`
        : `[System.Reflection.Assembly]::LoadWithPartialName('System.Windows.Forms') | Out-Null; $f = New-Object System.Windows.Forms.OpenFileDialog; $f.Title = '选择本地文件'; if ($f.ShowDialog() -eq [System.Windows.Forms.DialogResult]::OK) { [Console]::Out.Write([System.Convert]::ToBase64String([System.Text.Encoding]::UTF8.GetBytes($f.FileName))) }`
      const encoded = encodeUtf16LeBase64(rawPs)
      const res = await invoke<{ stdout: string; exitCode: number }>('execute_terminal_command', {
        command: `powershell -NoProfile -NonInteractive -STA -EncodedCommand ${encoded}`,
      })
      if (res && typeof res.stdout === 'string') {
        return decodeBase64Utf8(res.stdout)
      }
    } catch {
      // 继续降级至 WebView2 原生目录选择器
    }
  }

  // 2. Web 浏览器 / Dev 调试模式 / WebView2 原生文件选择器兜底
  if (isDir) {
    try {
      const drive = await chooseWebDirectory()
      if (drive) {
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('add-web-drive', { detail: drive }))
        }
        return drive.path
      }
      return null
    } catch {
      return null
    }
  }

  // 3. Web 浏览器单文件选择兜底
  return new Promise((resolve) => {
    try {
      const input = document.createElement('input')
      input.type = 'file'
      input.style.position = 'fixed'
      input.style.top = '-9999px'
      input.style.left = '-9999px'
      input.style.opacity = '0'
      document.body.appendChild(input)

      input.onchange = () => {
        const f = input.files?.[0]
        try {
          document.body.removeChild(input)
        } catch {}
        resolve(f ? f.name : null)
      }
      input.oncancel = () => {
        try {
          document.body.removeChild(input)
        } catch {}
        resolve(null)
      }
      input.click()
    } catch {
      resolve(null)
    }
  })
}
