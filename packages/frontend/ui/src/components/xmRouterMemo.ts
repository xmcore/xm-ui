import { createRoot } from 'solid-js'
import { createMemo, getOwner, onCleanup, runWithOwner } from '../utils/solidCompat'

/**
 * 为 @solidjs/router 的 query/params 代理提供独立 root owner（SolidJS 2.0 专用）
 * 上游 @solidjs/router@2.0.1 的 createMemoObject 在初始化时捕获父级 owner，
 * 子孙组件首次读取 searchParams.xxx / params.xxx 时调用 runWithOwner(ancestorOwner, ...)
 * 会触发 [RUN_WITH_ANCESTOR_OWNER] 警告；通过 createRoot 预先创建独立 scope 可彻底规避。
 */
export function createSafeMemoObject<T extends Record<string, any>>(fn: () => T): T {
    const map = new Map<PropertyKey, () => any>()
    let disposeScope: (() => void) | undefined
    const scope = createRoot((dispose) => {
        disposeScope = dispose
        return getOwner()
    })
    onCleanup(() => disposeScope?.())
    return new Proxy({} as T, {
        get(_, property) {
            if (!map.has(property)) {
                runWithOwner(scope, () => {
                    map.set(property, createMemo(() => fn()[property as keyof T]))
                })
            }
            return map.get(property)!()
        },
        getOwnPropertyDescriptor() {
            return { enumerable: true, configurable: true }
        },
        ownKeys() {
            return Reflect.ownKeys(fn())
        },
        has(_, property) {
            return property in fn()
        },
    })
}
