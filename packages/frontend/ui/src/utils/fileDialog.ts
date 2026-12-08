/**
 * fileDialog.ts — 全生态通用原生文件选择、另存为对话框与人机工学快捷键 Hook
 * 沉淀至 @xmcore/ui 公共生态，供全生态产品无缝复用
 * 遵循 Solid 2.0 与单文件 ≤ 300 行死锁规范
 */
import { onSettled, onCleanup } from '../utils/solidCompat';
import { isTauri } from '@xmcore/utils';

export interface FileDialogFilter {
  name: string;
  extensions: string[];
}

export interface SaveFileDialogOptions {
  title?: string;
  defaultPath?: string;
  filters?: FileDialogFilter[];
}

export interface OpenFileDialogOptions {
  title?: string;
  defaultPath?: string;
  filters?: FileDialogFilter[];
  directory?: boolean;
}

/**
 * 唤起系统原生「另存为」对话框，返回目标绝对路径字符串（用户取消则返回 null）
 */
export async function saveNativeFileDialog(options: SaveFileDialogOptions = {}): Promise<string | null> {
  // 1. 优先尝试 @tauri-apps/plugin-dialog
  if (isTauri()) {
    try {
      const dialogMod = await (import('@tauri-apps/plugin-dialog') as Promise<any>).catch(() => null);
      if (dialogMod && typeof dialogMod.save === 'function') {
        const selected = await dialogMod.save({
          title: options.title || '另存为',
          defaultPath: options.defaultPath,
          filters: options.filters,
        });
        if (typeof selected === 'string' && selected.trim()) {
          return selected;
        }
      }
    } catch (err) {
      console.warn('[fileDialog] @tauri-apps/plugin-dialog save 失败，尝试原生命令:', err);
    }

    // 2. 降级尝试 Tauri IPC 专属命令 pick_save_file_cmd
    try {
      const { invoke } = await import('@tauri-apps/api/core');
      const selected = await invoke<string | null>('pick_save_file_cmd', {
        title: options.title || '另存为',
        defaultName: options.defaultPath,
      });
      if (selected && selected.trim()) {
        return selected;
      }
    } catch (err) {
      console.warn('[fileDialog] pick_save_file_cmd 调用失败:', err);
    }
  }

  // 3. Web 离线环境 fallback
  return null;
}

/**
 * 唤起系统原生「打开文件」对话框，返回选中的物理文件绝对路径（用户取消则返回 null）
 */
export async function openNativeFileDialog(options: OpenFileDialogOptions = {}): Promise<string | null> {
  // 1. 优先尝试 @tauri-apps/plugin-dialog
  if (isTauri()) {
    try {
      const dialogMod = await (import('@tauri-apps/plugin-dialog') as Promise<any>).catch(() => null);
      if (dialogMod && typeof dialogMod.open === 'function') {
        const selected = await dialogMod.open({
          title: options.title || '打开文件',
          directory: options.directory || false,
          multiple: false,
          defaultPath: options.defaultPath,
          filters: options.filters,
        });
        if (typeof selected === 'string' && selected.trim()) {
          return selected;
        }
        if (Array.isArray(selected) && selected.length > 0 && typeof selected[0] === 'string') {
          return selected[0];
        }
      }
    } catch (err) {
      console.warn('[fileDialog] @tauri-apps/plugin-dialog open 失败，尝试原生命令:', err);
    }

    // 2. 降级尝试 Tauri IPC 专属命令 pick_open_file_cmd
    try {
      const { invoke } = await import('@tauri-apps/api/core');
      const selected = await invoke<string | null>('pick_open_file_cmd', {
        title: options.title || '打开文件',
        defaultDir: options.defaultPath,
      });
      if (selected && selected.trim()) {
        return selected;
      }
    } catch (err) {
      console.warn('[fileDialog] pick_open_file_cmd 调用失败:', err);
    }
  }

  // 3. Web 浏览器环境下通过隐藏 input 打开
  return new Promise((resolve) => {
    if (typeof document === 'undefined') return resolve(null);
    const input = document.createElement('input');
    input.type = 'file';
    input.style.display = 'none';
    input.onchange = () => {
      const file = input.files?.[0];
      if (file) {
        resolve(file.name);
      } else {
        resolve(null);
      }
      input.remove();
    };
    document.body.appendChild(input);
    input.click();
  });
}

/**
 * 让用户从本机挑一个文件并拿到 File 对象（需要读内容的场景，如远控会话内发文件）。
 * 各端通用（桌面 WebView / 手机浏览器），用户取消返回 null。
 */
export function pickBrowserFile(accept?: string): Promise<File | null> {
  return new Promise((resolve) => {
    if (typeof document === 'undefined') return resolve(null);
    const input = document.createElement('input');
    input.type = 'file';
    if (accept) input.accept = accept;
    input.style.display = 'none';
    let done = false;
    const finish = (file: File | null) => {
      if (done) return;
      done = true;
      input.remove();
      resolve(file);
    };
    input.onchange = () => finish(input.files?.[0] ?? null);
    input.addEventListener('cancel', () => finish(null));
    document.body.appendChild(input);
    input.click();
  });
}

export interface EditorShortcutsOptions {
  onSave?: () => void | Promise<void>;
  onSaveAs?: () => void | Promise<void>;
  onOpen?: () => void | Promise<void>;
  onNewTab?: () => void | Promise<void>;
  enabled?: () => boolean;
}

/**
 * 全生态标准文本编辑器全键盘快捷键监听 Hook (Ctrl+S, Ctrl+Shift+S, Ctrl+O, Ctrl+N)
 */
export function useEditorShortcuts(options: EditorShortcutsOptions) {
  const handleKeyDown = (e: KeyboardEvent) => {
    if (options.enabled && !options.enabled()) return;

    const isCtrlOrMeta = e.ctrlKey || e.metaKey;
    if (!isCtrlOrMeta) return;

    const key = e.key.toLowerCase();

    // 1. Ctrl+Shift+S: 另存为
    if (key === 's' && e.shiftKey) {
      e.preventDefault();
      e.stopPropagation();
      options.onSaveAs?.();
      return;
    }

    // 2. Ctrl+S: 保存
    if (key === 's' && !e.shiftKey) {
      e.preventDefault();
      e.stopPropagation();
      options.onSave?.();
      return;
    }

    // 3. Ctrl+O: 打开本地文件
    if (key === 'o') {
      e.preventDefault();
      e.stopPropagation();
      options.onOpen?.();
      return;
    }

    // 4. Ctrl+N: 新建标签
    if (key === 'n' && !e.shiftKey) {
      // 仅当提供了 onNewTab 时拦截
      if (options.onNewTab) {
        e.preventDefault();
        e.stopPropagation();
        options.onNewTab();
      }
    }
  };

  onSettled(() => {
    if (typeof window !== 'undefined') {
      window.addEventListener('keydown', handleKeyDown, { capture: true });
    }
  });

  onCleanup(() => {
    if (typeof window !== 'undefined') {
      window.removeEventListener('keydown', handleKeyDown, { capture: true });
    }
  });
}
