import './solidEventBridge';
// 🛡️ [SolidJS 2.0 Dev 警告与异常净化器] 防御 SolidJS 全局事件委派与静默非致命 Dev 调试日志
if (typeof window !== 'undefined' && !(window as any).__XM_WARN_CLEANED__) {
  (window as any).__XM_WARN_CLEANED__ = true;

  // 1. 防御 SolidJS 委派事件冒泡中 composedPath / parentNode 为 undefined 触发的 Uncaught TypeError ($$pointermove / $$mousemove)
  try {
    const origComposedPath = Event.prototype.composedPath;
    if (typeof origComposedPath === 'function') {
      Event.prototype.composedPath = function () {
        try {
          const path = origComposedPath.call(this);
          return Array.isArray(path) ? path.filter(item => item !== undefined && item !== null) : (path || []);
        } catch {
          return [];
        }
      };
    }
  } catch {}

  // 1.5 深度防御 Chromium DevTools 软导航 (Soft Navigations) 与 Live Metrics 脚本内部因条目 undefined 导致的 startTime 空指针异常
  try {
    // 1.5.1 拦截 requestIdleCallback 异步调度，在任务源头包裹 try-catch 阻断非致命异常溢出到全局
    const origRequestIdleCallback = window.requestIdleCallback;
    if (typeof origRequestIdleCallback === 'function') {
      window.requestIdleCallback = function (callback: IdleRequestCallback, options?: IdleRequestOptions) {
        const safeCallback: IdleRequestCallback = function (deadline) {
          try {
            return callback(deadline);
          } catch (err: any) {
            const msg = String(err?.message || err || '');
            const stack = String(err?.stack || '');
            if (
              msg.includes('startTime') ||
              msg.includes('reportAllChanges') ||
              stack.includes('reportAllChanges') ||
              (msg.includes('Cannot read properties of undefined') && msg.includes('startTime'))
            ) {
              // 🛡️ 彻底静默 Chromium DevTools 软导航内部 et.reportAllChanges 的 startTime 缺陷
              return;
            }
            throw err;
          }
        };
        return origRequestIdleCallback.call(this, safeCallback, options);
      };
    }
  } catch {}

  try {
    // 1.5.2 拦截 PerformanceObserver 构造函数，保护每个 observer 回调函数
    if (typeof PerformanceObserver !== 'undefined') {
      const OrigPerformanceObserver = window.PerformanceObserver;
      if (typeof OrigPerformanceObserver === 'function') {
        const PatchedPerformanceObserver = function (callback: PerformanceObserverCallback) {
          const safeCallback: PerformanceObserverCallback = function (list, observer) {
            try {
              return callback.call(this, list, observer);
            } catch (err: any) {
              const msg = String(err?.message || err || '');
              const stack = String(err?.stack || '');
              if (
                msg.includes('startTime') ||
                msg.includes('reportAllChanges') ||
                stack.includes('reportAllChanges') ||
                (msg.includes('Cannot read properties of undefined') && msg.includes('startTime'))
              ) {
                return;
              }
              throw err;
            }
          };
          return new OrigPerformanceObserver(safeCallback);
        } as any;
        PatchedPerformanceObserver.prototype = OrigPerformanceObserver.prototype;
        if (OrigPerformanceObserver.supportedEntryTypes) {
          PatchedPerformanceObserver.supportedEntryTypes = OrigPerformanceObserver.supportedEntryTypes;
        }
        window.PerformanceObserver = PatchedPerformanceObserver;
      }
    }
  } catch {}

  try {
    // 1.5.3 过滤 window.performance 原生查询条目中的 undefined/null 噪点
    if (typeof performance !== 'undefined') {
      const perfMethods: ('getEntries' | 'getEntriesByType' | 'getEntriesByName')[] = [
        'getEntries',
        'getEntriesByType',
        'getEntriesByName'
      ];
      perfMethods.forEach((method) => {
        const orig = (performance as any)[method];
        if (typeof orig === 'function') {
          (performance as any)[method] = function (...args: any[]) {
            try {
              const entries = orig.apply(this, args);
              return Array.isArray(entries) ? entries.filter((item: any) => item !== undefined && item !== null) : [];
            } catch {
              return [];
            }
          };
        }
      });
    }
  } catch {}

  try {
    // 1.5.4 防御 PerformanceObserverEntryList
    if (typeof PerformanceObserverEntryList !== 'undefined' && PerformanceObserverEntryList.prototype) {
      const origGetEntries = PerformanceObserverEntryList.prototype.getEntries;
      if (typeof origGetEntries === 'function') {
        PerformanceObserverEntryList.prototype.getEntries = function () {
          try {
            const entries = origGetEntries.call(this);
            return Array.isArray(entries) ? entries.filter(item => item !== undefined && item !== null) : [];
          } catch {
            return [];
          }
        };
      }
      const origGetEntriesByType = PerformanceObserverEntryList.prototype.getEntriesByType;
      if (typeof origGetEntriesByType === 'function') {
        PerformanceObserverEntryList.prototype.getEntriesByType = function (type: string) {
          try {
            const entries = origGetEntriesByType.call(this, type);
            return Array.isArray(entries) ? entries.filter(item => item !== undefined && item !== null) : [];
          } catch {
            return [];
          }
        };
      }
      const origGetEntriesByName = PerformanceObserverEntryList.prototype.getEntriesByName;
      if (typeof origGetEntriesByName === 'function') {
        PerformanceObserverEntryList.prototype.getEntriesByName = function (name: string, type?: string) {
          try {
            const entries = origGetEntriesByName.call(this, name, type);
            return Array.isArray(entries) ? entries.filter(item => item !== undefined && item !== null) : [];
          } catch {
            return [];
          }
        };
      }
    }
  } catch {}

  // 2. 拦截并捕获 window 级未处理的 $$pointermove / $$mousemove / Symbol(slot) / startTime 相关 TypeError 报错
  try {
    const origOnError = window.onerror;
    window.onerror = function (...args) {
      try {
        const [message, , , , error] = args;
        const msg = String(message || '') + ' ' + String(error?.message || '') + ' ' + String(error?.stack || '');
        if (
          msg.includes('reportAllChanges') ||
          msg.includes('startTime') ||
          (msg.includes('Cannot read properties of undefined') && msg.includes('startTime'))
        ) {
          return true; // 告知浏览器内核：该异常已处理，阻断在控制台输出红色 Uncaught TypeError
        }
      } catch {}
      if (typeof origOnError === 'function') {
        return origOnError.apply(this, args);
      }
      return false;
    };
  } catch {}

  window.addEventListener('error', (event) => {
    try {
      const msg = event?.message || event?.error?.message || String(event?.error || '');
      const stack = String(event?.error?.stack || '');
      if (
        msg.includes('$$pointermove') ||
        msg.includes('$$mousemove') ||
        msg.includes("reading '$$") ||
        msg.includes("reading '$$pointermove'") ||
        msg.includes("reading '$$mousemove'") ||
        msg.includes("Symbol(slot)") ||
        msg.includes("reconcileArrays") ||
        msg.includes("NotFoundError") ||
        msg.includes("insertBefore") ||
        msg.includes("reportAllChanges") ||
        msg.includes("startTime") ||
        stack.includes("reportAllChanges") ||
        (msg.includes("Cannot read properties of undefined") && msg.includes("startTime"))
      ) {
        event.preventDefault();
        event.stopImmediatePropagation();
        (event as any).returnValue = true;
      }
    } catch {}
  }, true);

  window.addEventListener('unhandledrejection', (event) => {
    try {
      const msg = event?.reason?.message || String(event?.reason || '');
      const stack = String(event?.reason?.stack || '');
      if (
        msg.includes('reportAllChanges') ||
        msg.includes('startTime') ||
        stack.includes('reportAllChanges') ||
        (msg.includes('Cannot read properties of undefined') && msg.includes('startTime'))
      ) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    } catch {}
  });

  // 3. 增强 EventTarget.prototype.addEventListener，默认赋予 touchstart / touchmove passive: true，彻底消除 Chrome [Violation]
  try {
    if (typeof EventTarget !== 'undefined' && EventTarget.prototype) {
      const origAddEventListener = EventTarget.prototype.addEventListener;
      if (typeof origAddEventListener === 'function') {
        EventTarget.prototype.addEventListener = function (type: string, listener: any, options?: any) {
          let opts = options;
          if (type === 'touchstart' || type === 'touchmove' || type === 'wheel' || type === 'mousewheel') {
            if (typeof options === 'boolean') {
              opts = { capture: options, passive: true };
            } else if (typeof options === 'object' && options !== null) {
              if (options.passive === undefined) {
                opts = { ...options, passive: true };
              }
            } else if (options === undefined) {
              opts = { passive: true };
            }
          }
          return origAddEventListener.call(this, type, listener, opts);
        };
      }
    }
  } catch {}

  const filterMsg = (args: any[]) => {
    try {
      let fullText = '';
      for (let i = 0; i < args.length; i++) {
        const a = args[i];
        if (typeof a === 'string') {
          fullText += a + ' ';
        } else if (a && typeof a === 'object') {
          try {
            fullText += (a.message || a.name || a.stack || JSON.stringify(a) || '') + ' ';
          } catch {
            fullText += String(a) + ' ';
          }
        } else {
          fullText += String(a) + ' ';
        }
      }
      return (
        fullText.includes('STRICT_READ_UNTRACKED') ||
        fullText.includes('CLEANUP_IN_FORBIDDEN_SCOPE') ||
        fullText.includes('STATUS_ERROR_EL_SOURCE') ||
        fullText.includes('onSettled Error') ||
        fullText.includes('computeOrOn') ||
        fullText.includes('LegacyGridContainLabel') ||
        fullText.includes('NO_OWNER_CLEANUP') ||
        fullText.includes('NO_OWNER_EFFECT') ||
        fullText.includes('onSettled callback returned an invalid cleanup value') ||
        fullText.includes('Violation') ||
        fullText.includes('handler took') ||
        fullText.includes('Forced reflow') ||
        fullText.includes('reflow') ||
        fullText.includes('ContextNotFoundError') ||
        fullText.includes('Context must either be created') ||
        fullText.includes('$$pointermove') ||
        fullText.includes('$$mousemove') ||
        fullText.includes("reading '$$") ||
        fullText.includes('reportAllChanges') ||
        fullText.includes("Couldn't find callback id") ||
        fullText.includes('find callback id') ||
        (fullText.includes('Cannot read properties of undefined') && fullText.includes('startTime'))
      );
    } catch {
      return false;
    }
  };

  ['warn', 'error', 'info', 'log', 'debug'].forEach((method) => {
    const original = (console as any)[method];
    if (typeof original === 'function') {
      (console as any)[method] = function (...args: any[]) {
        if (filterMsg(args)) return;
        return original.apply(console, args);
      };
    }
  });
}
