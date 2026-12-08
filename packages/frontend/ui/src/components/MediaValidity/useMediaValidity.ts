/// useMediaValidity — 全生态媒体记录源文件有效性检测与级联失效追踪 Hook
import { createEffect, createMemo, createSignal, onSettled } from 'solid-js';
import { checkPathsExist, isLocalFilePath } from '@xmcore/utils';

export interface UseMediaValidityOptions {
  /** 监听的全局文件/文件夹删除事件名（默认监听 xm-file-deleted） */
  deleteEvents?: string[];
  /** 路径标准化函数（默认统一斜杠并转小写，适配 Windows 大小写不敏感路径） */
  normalize?: (path: string) => string;
  /** 是否在路径变化时自动执行磁盘校验（默认 true） */
  autoCheck?: boolean;
}

export interface MediaValidityResult {
  /** 已失效的标准化路径集合 */
  invalidSet: () => Set<string>;
  /** 已失效的原始路径列表（可直接用于批量移除） */
  invalidPaths: () => string[];
  /** 失效记录数量 */
  invalidCount: () => number;
  /** 是否正在扫描检测 */
  checking: () => boolean;
  /** 判断单条路径是否已失效 */
  isInvalid: (path: string) => boolean;
  /** 手动重新检测所有本地路径 */
  recheck: () => Promise<void>;
}

export function defaultNormalizeMediaPath(p: string): string {
  return (p || '').replace(/\\/g, '/').replace(/\/+$/, '').toLowerCase().trim();
}

/** 判断 target 是否等于 deletedPath 或位于被删文件夹 deletedPath 下 */
function isPathAffectedByDeletion(targetNorm: string, deletedNorm: string): boolean {
  if (!targetNorm || !deletedNorm) return false;
  return targetNorm === deletedNorm || targetNorm.startsWith(`${deletedNorm}/`);
}

export function useMediaValidity(
  paths: () => string[],
  options: UseMediaValidityOptions = {},
): MediaValidityResult {
  const normalize = options.normalize ?? defaultNormalizeMediaPath;
  const events = options.deleteEvents ?? ['xm-file-deleted'];
  const autoCheck = options.autoCheck !== false;

  const [invalidSet, setInvalidSet] = createSignal<Set<string>>(new Set());
  const [checking, setChecking] = createSignal(false);
  let checkSeq = 0;
  let debounceTimer: ReturnType<typeof setTimeout> | undefined;

  async function runCheck(targetPaths: string[]) {
    const seq = ++checkSeq;
    const localPaths = targetPaths.filter(isLocalFilePath);
    if (localPaths.length === 0) {
      if (seq === checkSeq) {
        setInvalidSet(new Set<string>());
        setChecking(false);
      }
      return;
    }

    setChecking(true);
    try {
      const existsMap = await checkPathsExist(localPaths);
      if (seq !== checkSeq) return;
      const next = new Set<string>();
      for (const p of localPaths) {
        if (existsMap[p] === false) {
          next.add(normalize(p));
        }
      }
      setInvalidSet(next);
    } finally {
      if (seq === checkSeq) setChecking(false);
    }
  }

  const recheck = () => runCheck(paths());

  function markDeletedFromEvent(detail: unknown) {
    const deletedRaw = Array.isArray(detail) ? detail : [detail];
    const deletedNorms = deletedRaw
      .filter((x): x is string => typeof x === 'string' && x.length > 0)
      .map(normalize);

    if (deletedNorms.length > 0) {
      const next = new Set(invalidSet());
      for (const p of paths()) {
        const norm = normalize(p);
        if (deletedNorms.some((d) => isPathAffectedByDeletion(norm, d))) {
          next.add(norm);
        }
      }
      setInvalidSet(next);
    }

    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      void runCheck(paths());
    }, 120);
  }

  // 两段式 createEffect：仅在路径签名变化时触发磁盘检测
  const pathSignature = createMemo(() =>
    paths().filter(isLocalFilePath).map(normalize).sort().join('\n'),
  );

  createEffect(
    () => pathSignature(),
    () => {
      if (!autoCheck) return;
      if (debounceTimer) clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        void runCheck(paths());
      }, 60);
      return () => {
        if (debounceTimer) clearTimeout(debounceTimer);
      };
    },
  );

  onSettled(() => {
    if (typeof window === 'undefined') return;
    const handler = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      markDeletedFromEvent(detail);
    };
    for (const ev of events) {
      window.addEventListener(ev, handler);
    }
    return () => {
      if (debounceTimer) clearTimeout(debounceTimer);
      for (const ev of events) {
        window.removeEventListener(ev, handler);
      }
    };
  });

  const isInvalid = (path: string) => {
    if (!path || !isLocalFilePath(path)) return false;
    return invalidSet().has(normalize(path));
  };

  const invalidPaths = createMemo(() => {
    const set = invalidSet();
    if (set.size === 0) return [];
    return paths().filter((p) => isLocalFilePath(p) && set.has(normalize(p)));
  });

  const invalidCount = createMemo(() => invalidPaths().length);

  return {
    invalidSet,
    invalidPaths,
    invalidCount,
    checking,
    isInvalid,
    recheck,
  };
}
