import { browserHistory, createRouter, useNavigate, useParams } from '@solidjs/router';
import { untrack, JSX, Loading } from '../utils/solidCompat';
import { createSafeMemoObject } from './xmRouterMemo';

/** 读取 Vite 注入的应用子路径（如 /某内部产品），根部署时返回空串 */
function getAppBase(): string {
    const b = (import.meta.env.BASE_URL || import.meta.env.VITE_BASE || '').trim()
    return b === '/' ? '' : b.replace(/\/$/, '')
}

/**
 * Solid Router 2：以 `/` 开头的路径视为「整站文档绝对路径」，不会自动拼 base。
 * 子路径部署（/xm-xxx/）下若不补齐，navigate('/console') 会硬跳到域名根 /console。
 */
export function resolveAppHref(raw: string): string {
    if (!raw || raw === '#' || raw.startsWith('http://') || raw.startsWith('https://') || raw.startsWith('//')) {
        return raw
    }
    const base = getAppBase()
    if (base && raw.startsWith('/') && !raw.startsWith(base + '/') && raw !== base) {
        return base + raw
    }
    return raw
}

export function Route(props: { path?: string; component?: any; children?: any }) {
    return props as any
}

export function A(props: {
    href?: string
    class?: string
    className?: string
    target?: string
    onClick?: (e: MouseEvent) => void
    children?: any
    [key: string]: any
}) {
    let navigate: any
    try {
        navigate = useNavigate()
    } catch {
        navigate = null
    }

    const computeHref = () => resolveAppHref(props.href || '#')

    const handleClick = (e: MouseEvent) => {
        if (props.onClick) {
            props.onClick(e)
        }

        const raw = props.href || ''
        const isExternal = raw.startsWith('http://') || raw.startsWith('https://') || raw.startsWith('//') || props.target === '_blank'

        if (props.onClick && (raw === '#' || !raw)) {
            e.preventDefault()
            return
        }

        if (!isExternal && raw && raw !== '#' && !e.defaultPrevented && !e.ctrlKey && !e.metaKey && !e.shiftKey && e.button === 0) {
            e.preventDefault()
            const targetUrl = computeHref()
            let nav = navigate
            if (!nav) {
                try { nav = useNavigate() } catch {}
            }
            if (nav) {
                try {
                    // 🛡️ 性能与非阻塞交互优化：
                    // 将大型页面的路由切换与 Solid 2.0 响应式树的构建/销毁调度至下一个事件循环宏任务
                    // 彻底解耦 DOM 'click' 原生事件的同步调用栈，避免 Solid 2.0 的 flush() 导致主线程长任务，
                    // 消除 [Violation] 'click' handler took XXms 警告，并保障点击动效即时反馈
                    setTimeout(() => {
                        nav(targetUrl)
                    }, 0)
                    return
                } catch { /* 降级到 pushState */ }
            }
            if (typeof window !== 'undefined') {
                setTimeout(() => {
                    window.history.pushState(null, '', targetUrl)
                    window.dispatchEvent(new PopStateEvent('popstate'))
                }, 0)
            }
        }
    }

    const domProps = () => {
        const rest = { ...props }
        delete rest.href
        delete rest.class
        delete rest.className
        delete rest.target
        delete rest.onClick
        delete rest.children
        return rest
    }

    return (
        <a
            href={computeHref()}
            class={props.class || props.className}
            target={props.target}
            onClick={handleClick}
            {...domProps()}
        >
            {props.children}
        </a>
    )
}

export function Navigate(props: { href?: string; to?: string }) {
    let navigate: any
    try {
        navigate = useNavigate()
    } catch {
        navigate = null
    }
    const target = resolveAppHref(props.href || props.to || '/')
    if (navigate) {
        navigate(target)
    } else if (typeof window !== 'undefined') {
        window.location.href = target
    }
    return null
}

/**
 * 安全解包 JSX children / prop Getter
 * ⚠️ 注意：绝对不可对 component（如 lazy() 组件）执行解包调用，
 * 否则会触发 SolidJS 2.0 的 [PENDING_ASYNC_UNTRACKED_READ] 报错与挂起崩溃！
 *
 * 🛡️ 防 Terser 混淆：不依赖 `.toString().includes('Component')` 此类会被压缩的名字检测。
 * 改用 `import(` 关键字（永远不被混淆） + 函数特征（accepts props / is lazy wrapper）来判定。
 */
function safeResolve(val: any): any {
    if (typeof val !== 'function') return val
    
    // ⚠️ 关键：判定是否为 SolidJS 组件 / lazy 组件，防止误调用触发运行时崩溃
    // 策略：检查包含 'import(' (lazy 组件特征，Terser 不混淆关键字)
    //        或函数形参数量 > 0 (组件接受 props 的特征)
    //        或函数体包含 createComponent (内部编译特征)
    //        或原型为 React/Solid Class 组件
    try {
        const str = val.toString()
        // lazy() 组件在 Terser 下仍保留 'import(' 字符串（关键字不受混淆）
        if (str.includes('import(')) return val
        // 含 solidCreateText / createComponent 的编译中间码（混淆后仍保留函数调用链）
        if (str.includes('createComponent')) return val
        // 接受 props 的组件（至少 1 个形参）→ 不解包
        if (val.length > 0 && str.includes('props')) return val
    } catch { /* toString() 可能失败，降级为不解包 */ }

    try {
        return val()
    } catch {
        return val
    }
}

/**
 * 从 JSX <Route> 元素树解析路由定义数组
 * 支持 SolidJS 响应式 Getter 安全解包与路由定义提取
 */
function parseRoutes(rawChildren: any): any[] {
    const children = safeResolve(rawChildren)
    if (!children) return []
    
    const list = Array.isArray(children) ? children : [children]
    const routes: any[] = []

    for (const rawItem of list) {
        const item = safeResolve(rawItem)
        if (!item) continue

        if (Array.isArray(item)) {
            routes.push(...parseRoutes(item))
            continue
        }

        let nodeProps: any = null
        if (typeof item === 'object' && item !== null) {
            if ('props' in item && item.props && typeof item.props === 'object') {
                // SolidJS 1.x 节点格式 ({ type, props: { path, component, children } })
                nodeProps = item.props
            } else if ('path' in item || 'component' in item || 'children' in item) {
                // SolidJS 2.0 节点格式 / Route() 返回对象
                nodeProps = item
            }
        }
        if (!nodeProps) continue

        const path = safeResolve(nodeProps.path)
        // ⚠️ 关键：component 属性绝对不可调用 safeResolve / 函数求值，保持原样传递给 createRouter
        const component = nodeProps.component
        const childRoutes = nodeProps.children ? parseRoutes(nodeProps.children) : undefined

        if (path !== undefined || component !== undefined || childRoutes) {
            const routeDef: any = {}
            if (path !== undefined) routeDef.path = path
            if (component !== undefined) {
                routeDef.component = component
            }
            if (childRoutes && childRoutes.length > 0) routeDef.children = childRoutes
            routes.push(routeDef)
        }
    }
    return routes
}

export interface XmRouterProps {
    children?: JSX.Element
    base?: string
    root?: any
}

export function XmRouter(props: XmRouterProps) {
    const RouterComp = untrack(() => {
        let safeBaseUrl = props.base ?? (import.meta.env.BASE_URL ? import.meta.env.BASE_URL.replace(/\/$/, '') : '')
        if (!safeBaseUrl && import.meta.env.VITE_BASE) {
            safeBaseUrl = import.meta.env.VITE_BASE.replace(/\/$/, '')
        }
        const parsed = parseRoutes(props.children)
        const baseHistory = typeof window !== 'undefined' ? browserHistory() : undefined
        const history = baseHistory ? {
            ...baseHistory,
            utils: {
                ...baseHistory.utils,
                queryWrapper: (getQuery: () => any) => createSafeMemoObject(getQuery),
                paramsWrapper: (getParams: () => any) => createSafeMemoObject(getParams),
            },
        } : undefined
        return createRouter({
            routes: parsed,
            base: safeBaseUrl,
            ...(history ? { history } : {}),
        })
    })

    return (
        <Loading fallback={null}>
            <RouterComp>
                {props.root}
            </RouterComp>
        </Loading>
    )
}

/**
 * 防御型安全路由跳转钩子 (SolidJS 2.0 专用)
 * 即使处于非 Router 上下文（如桌面端 KeepAliveView 或独立挂载组件）中，
 * 也能安全降级执行 hash/history 跳转，绝对禁止抛出 ContextNotFoundError
 */
export function useSafeNavigate(): (to: string | number, options?: any) => void {
    let nav: any = null
    try {
        nav = useNavigate()
    } catch {
        nav = null
    }

    return (to: string | number, options?: any) => {
        if (typeof to === 'string') {
            to = resolveAppHref(to)
        }
        if (nav) {
            try {
                nav(to, options)
                return
            } catch {}
        }
        if (typeof to === 'number') {
            window.history.go(to)
        } else if (typeof to === 'string') {
            if (to.startsWith('http://') || to.startsWith('https://')) {
                window.location.href = to
            } else {
                window.location.assign(to)
            }
        }
    }
}

/**
 * 防御型安全路由参数钩子 (SolidJS 2.0 专用)
 * 非 Router 上下文（桌面端状态切换 / KeepAliveView 直接挂载页面）返回空对象，
 * 绝对禁止抛出 ContextNotFoundError 导致 REACTIVITY_HALTED 全应用假死
 */
export function useSafeParams<T extends Record<string, string> = Record<string, string>>(): Partial<T> {
    try {
        return useParams() as Partial<T>
    } catch {
        return {}
    }
}
