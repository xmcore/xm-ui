export { arrayEqual, shallowEqual } from '@xmcore/utils';
export { createStore, produce } from '../solidStoreCompat'
export { render, hydrate, type JSX, type ComponentProps } from '@solidjs/web'

import * as solidJs from 'solid-js'

export const resetErrorHalt = () => {}

export function createComponent<T>(Comp: any, props: T): any {
  const owner: any = solidJs.getOwner();
  if (owner && (owner._config & 16)) {
    // 禁区禁止把子组件挂到祖先 Owner（否则路由离开后子树残留）
    console.warn('[solidCompat] createComponent 在禁区被调用，已跳过以防图增长泄漏');
    return null as any;
  }
  return (solidJs.createComponent as any)(Comp, props);
}

export function createRoot<T>(fn: (dispose: () => void) => T, options?: any): T {
  const owner: any = solidJs.getOwner();
  if (owner && (owner._config & 16)) {
    // 禁区禁止逃逸 createRoot 到祖先：调用方必须自行持有 dispose，否则会 orphan
    console.warn('[solidCompat] createRoot 在禁区被调用，已跳过以防图增长泄漏');
    const noopDispose = () => {};
    return fn(noopDispose);
  }
  return solidJs.createRoot(fn, options);
}

export function createMemo<T>(compute: (prev?: T) => T, valueOrOptions?: any, maybeOptions?: any): () => T {
  let options = maybeOptions;
  let hasInitialValue = false;
  let initialValue: any;
  if (arguments.length >= 2) {
    const isOptionsObject =
      arguments.length === 2 &&
      typeof valueOrOptions === 'object' &&
      valueOrOptions !== null &&
      !Array.isArray(valueOrOptions) &&
      ('equals' in valueOrOptions || 'sync' in valueOrOptions || 'name' in valueOrOptions || 'lazy' in valueOrOptions);
    if (isOptionsObject) {
      options = valueOrOptions;
    } else {
      hasInitialValue = true;
      initialValue = valueOrOptions;
    }
  }
  let initialized = false;
  const wrappedCompute = hasInitialValue
    ? (prev?: T) => {
        if (!initialized) {
          initialized = true;
          return compute(prev !== undefined ? prev : initialValue);
        }
        return compute(prev);
      }
    : compute;

  const owner: any = solidJs.getOwner();
  if (owner && (owner._config & 16)) {
    // 禁区退化为惰性函数，绝不把 memo 挂到祖先 Owner（跨 /automation 导航 GRAPH_GROWTH 主因）
    let prev: T | undefined = hasInitialValue ? initialValue : undefined;
    let ready = false;
    return () => {
      if (!ready && hasInitialValue) {
        ready = true;
        prev = compute(initialValue);
        return prev as T;
      }
      prev = compute(prev);
      ready = true;
      return prev as T;
    };
  }
  return (solidJs.createMemo as any)(wrappedCompute, options);
}

export const patchableRaw = (v: any) => v
export const registerRowOps = () => {}
export const registerSlotPatch = () => {}
export const registerPatch = () => {}

export const OBSERVE = undefined;
export const NoHydrateContext = null
export const ROOT_ERROR_HOOK = null
export const configureClientErrors = null
export const isStatic = null
export const materializeContainerTrace: any = () => {};

export {
  $REFRESH, storePath, storeHasOptimisticFamily, storeIsShallow, mergeSources, createOwner
} from '@solidjs/signals'

export {
  type Accessor, type Setter, type Component, type ParentProps, type ParentComponent, type ValidComponent, type Signal,
  $DEVCOMP, DEV, $PROXY, $TRACK,
  Errored, Hydration, Loading, Match, NoHydration, Repeat, Reveal, Show, Switch,
  createErrorBoundary, createLoadingBoundary, createOptimistic, createOptimisticStore,
  createProjection, createRenderEffect, createRevealOrder, createUniqueId, enableHydration,
  creationStamp, getProjectionTrace, inLiveServerComponentScope, inServerComponentScope,
  reportServerError, runInServerComponentScope, shareAsyncIterable,
  sharedConfig, ssrHandleError, ssrSanitizeError, ssrScope,
  NotReadyError, TimeoutError, action, affects, createReaction, deep, enableExternalSource,
  enforceLoadingBoundary, flatten, flush, getNextChildId, getObserver, getOwner, isDisposed, isEqual, isPending, isWrappable,
  latest, mapArray, merge, omit, reconcile, refresh, repeat, resolve, until, runWithOwner, snapshot, snapshot as unwrap, untrack
} from 'solid-js'
