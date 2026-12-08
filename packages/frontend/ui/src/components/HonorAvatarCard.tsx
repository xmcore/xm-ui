/**
 * HonorAvatarCard.tsx — 倾斜行星星环（Saturn Ring）3D 深度环绕荣耀头像卡片
 * 沉淀至 @xmcore/ui 公共零件包，统筹支持音乐星光殿堂前三甲、致谢守护墙与用户管理端荣誉看板。
 * 遵循 docs/guides/page-modular.md 规范，单文件严格死锁在 300 行以内。
 */
import { createMemo, onCleanup, createUniqueId, Show, createSignal, createTrackedEffect } from 'solid-js'
import { Avatar } from './Avatar'

export interface HonorAvatarCardProps {
    avatarUrl?: string
    nickname?: string
    rank?: 1 | 2 | 3
    activeTitle?: string
    titleColor?: string
    titleIcon?: string
    isOfficialTitle?: boolean
    brandColor?: string
    brandGradient?: string
    amountYuan?: number
    quote?: string
    isGuardianBadge?: boolean
    date?: string
    showCardBg?: boolean
    hideSubtitleBadge?: boolean
    compact?: boolean
    isPlaying?: boolean
    isSelf?: boolean
    nowPlayingTrack?: string
    companionAvatarUrl?: string
    companionNickname?: string
    onDisconnectSync?: () => void
    onAvatarClick?: () => void
}

export function HonorAvatarCard(props: HonorAvatarCardProps) {
    const getInitialMobile = () => typeof window !== 'undefined' ? window.matchMedia('(max-width: 768px)').matches : false
    const [isMobile, setIsMobile] = createSignal(getInitialMobile())

    createTrackedEffect(() => {
        if (typeof window === 'undefined') return
        const mq = window.matchMedia('(max-width: 768px)')
        const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches)
        mq.addEventListener('change', handler)
        onCleanup(() => mq.removeEventListener('change', handler))
    })

    const instanceId = createUniqueId()
    let frontTextPathRef: SVGTextPathElement | undefined
    let backTextPathRef: SVGTextPathElement | undefined
    let satGroupRef: SVGGElement | undefined

    const isR1 = () => props.rank === 1
    const avatarSize = createMemo(() => props.compact ? (isMobile() ? 36 : 42) : isR1() ? (isMobile() ? 48 : 60) : (isMobile() ? 38 : 46))
    const svgWidth = createMemo(() => props.compact ? (isMobile() ? 112 : 128) : isR1() ? (isMobile() ? 136 : 168) : (isMobile() ? 110 : 132))
    const svgHeight = createMemo(() => props.compact ? (isMobile() ? 56 : 64) : isR1() ? (isMobile() ? 72 : 86) : (isMobile() ? 58 : 68))
    const cx = createMemo(() => svgWidth() / 2)
    const cy = createMemo(() => svgHeight() / 2)
    const rx = createMemo(() => props.compact ? (isMobile() ? 44 : 52) : isR1() ? (isMobile() ? 54 : 68) : (isMobile() ? 44 : 54))
    const ry = createMemo(() => props.compact ? (isMobile() ? 14 : 17) : isR1() ? (isMobile() ? 18 : 22) : (isMobile() ? 14 : 17))

    const frontOrbitD = createMemo(() => `M ${cx() - rx()} ${cy()} A ${rx()} ${ry()} 0 0 0 ${cx() + rx()} ${cy()}`)
    const backOrbitD = createMemo(() => `M ${cx() - rx()} ${cy()} A ${rx()} ${ry()} 0 0 1 ${cx() + rx()} ${cy()}`)

    const ringAccentColor = createMemo(() => props.rank === 1 ? (props.brandColor || '#f59e0b') : props.rank === 2 ? '#94a3b8' : props.rank === 3 ? '#b45309' : (props.brandColor || props.titleColor || '#f59e0b'))
    const trackColor = createMemo(() => isR1() ? ringAccentColor() : (props.titleColor || ringAccentColor()))

    const normalizedTitleIcon = createMemo(() => {
        const ic = props.titleIcon
        if (!ic || ic === 'i-carbon-medal') return 'i-carbon-badge'
        if (ic === 'i-carbon-crown') return 'i-ri-vip-crown-fill'
        return ic
    })

    const rawTitle = createMemo(() => props.activeTitle?.trim() || '')
    const hasRing = createMemo(() => rawTitle().length > 0)
    const isLyricMode = createMemo(() => props.isPlaying || rawTitle().startsWith('正在播放') || rawTitle().includes(' - '))
    const formattedTitle = createMemo(() => {
        const t = rawTitle()
        if (!t) return ''
        if (isLyricMode()) return `♪ ${t} ♪`
        return t.length <= 7 ? `✦ ${t} ✦` : `· ${t} ·`
    })

    const titleFontSize = createMemo(() => {
        const len = rawTitle().length
        const mob = isMobile()
        const r1 = isR1()
        if (len <= 4) return r1 ? (mob ? '9.5px' : '10.5px') : mob ? '8.5px' : '9.5px'
        if (len <= 7) return r1 ? (mob ? '8.2px' : '9.2px') : mob ? '7.5px' : '8.2px'
        if (len <= 11) return r1 ? (mob ? '7.2px' : '8.0px') : mob ? '6.6px' : '7.2px'
        if (len <= 16) return r1 ? (mob ? '6.3px' : '7.0px') : mob ? '5.8px' : '6.4px'
        return r1 ? (mob ? '5.5px' : '6.2px') : mob ? '5.0px' : '5.6px'
    })

    const titleLetterSpacing = createMemo(() => (rawTitle().length <= 4 ? '1px' : rawTitle().length <= 7 ? '0.5px' : '0.2px'))
    const frontOrbitPathId = createMemo(() => `honor-front-orbit-${props.rank ?? 'u'}-${instanceId}`)
    const backOrbitPathId = createMemo(() => `honor-back-orbit-${props.rank ?? 'u'}-${instanceId}`)

    const textPct = createMemo(() => {
        const len = rawTitle().length
        if (len <= 4) return 30
        if (len <= 7) return 42
        if (len <= 10) return 55
        return len <= 15 ? 70 : 88
    })

    createTrackedEffect(() => {
        if (!hasRing() && !props.companionAvatarUrl) return
        let animId: number
        const startTime = performance.now()
        const duration = isR1() ? 16000 : 19000

        const loop = (now: number) => {
            const elapsed = now - startTime
            const progress = (elapsed % duration) / duration
            const pct = textPct()

            if (hasRing()) {
                if (progress < 0.5) {
                    const p = progress / 0.5
                    const offset = -pct + (100 + pct) * p
                    const opacity = p < 0.05 ? p / 0.05 : p > 0.95 ? (1 - p) / 0.05 : 1
                    if (frontTextPathRef) { frontTextPathRef.setAttribute('startOffset', `${offset.toFixed(2)}%`); frontTextPathRef.setAttribute('opacity', opacity.toFixed(3)); }
                    if (backTextPathRef) backTextPathRef.setAttribute('opacity', '0')
                } else {
                    const p = (progress - 0.5) / 0.5
                    const offset = 100 - (100 + pct) * p
                    const opacity = (p < 0.05 ? p / 0.05 : p > 0.95 ? (1 - p) / 0.05 : 1) * 0.65
                    if (backTextPathRef) { backTextPathRef.setAttribute('startOffset', `${offset.toFixed(2)}%`); backTextPathRef.setAttribute('opacity', opacity.toFixed(3)); }
                    if (frontTextPathRef) frontTextPathRef.setAttribute('opacity', '0')
                }
            }

            if (satGroupRef) {
                const satProgress = (elapsed % (isR1() ? 14000 : 17000)) / (isR1() ? 14000 : 17000)
                const theta = satProgress * Math.PI * 2
                const satX = cx() - rx() * Math.cos(theta)
                const satY = cy() + ry() * Math.sin(theta)
                satGroupRef.setAttribute('transform', `translate(${satX.toFixed(2)}, ${satY.toFixed(2)})`)
            }
            animId = requestAnimationFrame(loop)
        }

        animId = requestAnimationFrame(loop)
        onCleanup(() => cancelAnimationFrame(animId))
    })

    return (
        <div class={`flex flex-col items-center justify-between transition-all select-none ${
            props.showCardBg ? 'p-3 rounded-2xl bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.08)] shadow-md' : ''
        }`}>
            <div class="relative flex items-center justify-center my-0.5" style={{ width: `${svgWidth()}px`, height: `${svgHeight()}px` }}>
                {/* 1. 星环后半段虚线轨道与背部文字 */}
                <Show when={hasRing()}>
                    <svg viewBox={`0 0 ${svgWidth()} ${svgHeight()}`} class="absolute inset-0 w-full h-full pointer-events-none overflow-visible" style={{ transform: 'rotate(-12deg)', 'z-index': 1, opacity: 0.7 }}>
                        <defs><path id={backOrbitPathId()} d={backOrbitD()} fill="none" /></defs>
                        <path d={backOrbitD()} fill="none" stroke={trackColor()} stroke-width="3.2" stroke-linecap="round" stroke-opacity="0.14" />
                        <path d={backOrbitD()} fill="none" stroke="#ffffff" stroke-width="1.5" stroke-dasharray="4 3.5" stroke-linecap="round" stroke-opacity="0.45" />
                        <path d={backOrbitD()} fill="none" stroke={trackColor()} stroke-width="1.2" stroke-dasharray="4 3.5" stroke-linecap="round" stroke-opacity="0.78" />
                        <text font-size={titleFontSize()} font-weight="700" fill="#ffffff" letter-spacing={titleLetterSpacing()} dy={isMobile() ? '-3' : '-3.5'} style={{ filter: 'drop-shadow(0 1px 2px rgba(0, 0, 0, 0.85))' }}>
                            <textPath ref={backTextPathRef} href={`#${backOrbitPathId()}`} startOffset="100%" opacity="0">{formattedTitle()}</textPath>
                        </text>
                    </svg>
                </Show>

                {/* 2. 行星主体头像（居中） */}
                <div
                    class={`relative rounded-full flex items-center justify-center transition-transform ${
                        props.onAvatarClick ? 'cursor-pointer hover:scale-105 active:scale-95' : ''
                    }`}
                    style={{ width: `${avatarSize()}px`, height: `${avatarSize()}px`, 'z-index': 10 }}
                    onClick={() => props.onAvatarClick?.()}
                    title={props.isSelf ? (props.isPlaying ? `我的席位 · 正在收听: ${props.nowPlayingTrack || '音乐'}` : '我的荣耀席位') : (props.nowPlayingTrack ? (props.isPlaying ? `正在跟听: ${props.nowPlayingTrack} (点击暂停)` : `点击同频跟听: ${props.nowPlayingTrack}`) : undefined)}
                >
                    <Show when={props.rank !== undefined || props.isGuardianBadge}>
                        <span class="absolute -top-2 left-1/2 -translate-x-1/2 text-white font-extrabold px-1.5 py-0.2 rounded-full shadow-md flex items-center gap-0.5 whitespace-nowrap" style={{
                            'font-size': isR1() ? (isMobile() ? '8px' : '9px') : '8px',
                            background: isR1() ? props.brandGradient || 'linear-gradient(135deg, #f59e0b, #d97706)' : props.rank === 2 ? 'linear-gradient(135deg, #64748b, #475569)' : props.rank === 3 ? 'linear-gradient(135deg, #b45309, #78350f)' : 'linear-gradient(135deg, #7c3aed, #4f46e5)',
                            border: '1px solid rgba(255, 255, 255, 0.25)',
                            'z-index': 30
                        }}>
                            <Show when={isR1()}>
                                <svg viewBox="0 0 24 24" class="w-2.5 h-2.5 fill-amber-200 shrink-0" aria-hidden="true">
                                    <path d="M5 16L3 5l5.5 5L12 4l3.5 6L21 5l-2 11H5m14 3c0 .6-.4 1-1 1H6c-.6 0-1-.4-1-1v-1h14v1z" />
                                </svg>
                            </Show>
                            <Show when={props.rank !== undefined} fallback={<span>✦ 守护者</span>}><span>NO.{props.rank}</span></Show>
                        </span>
                    </Show>
                    <Avatar
                        src={props.avatarUrl}
                        name={props.nickname || '用户'}
                        size={avatarSize()}
                        class="w-full h-full rounded-full shadow-md object-cover overflow-hidden shrink-0"
                        style={{
                            border: `${isR1() ? (isMobile() ? '2px' : '2.5px') : '2px'} solid ${isR1() ? props.titleColor || ringAccentColor() : 'rgba(255,255,255,0.25)'}`,
                            'box-shadow': isR1() ? `0 0 14px ${props.titleColor || 'rgba(245, 158, 11, 0.45)'}` : '0 2px 10px rgba(0,0,0,0.4)',
                        }}
                    />
                    {/* 居中动态音频波形动画（高低起伏律动的多柱 SVG 音波） */}
                    <Show when={props.isPlaying}>
                        <div
                            class="absolute inset-0 m-auto rounded-full flex items-center justify-center pointer-events-none z-30"
                            style={{ width: `${Math.round(avatarSize() * 0.7)}px`, height: `${Math.round(avatarSize() * 0.7)}px`, background: 'rgba(0, 0, 0, 0.48)', 'box-shadow': '0 0 10px rgba(0,0,0,0.5)' }}
                        >
                            <svg viewBox="0 0 24 24" class="w-4 h-4 md:w-5 md:h-5 text-white overflow-visible" fill="none">
                                <rect x="3" y="6" width="2.4" height="12" rx="1.2" fill="#ffffff" style={{ filter: 'drop-shadow(0 0 3px rgba(255,255,255,0.85))' }}><animate attributeName="height" values="5;15;6;17;5" dur="1s" repeatCount="indefinite" /><animate attributeName="y" values="14;4;13;2.5;14" dur="1s" repeatCount="indefinite" /></rect>
                                <rect x="7.5" y="3" width="2.4" height="18" rx="1.2" fill="#ffffff" style={{ filter: 'drop-shadow(0 0 3px rgba(255,255,255,0.85))' }}><animate attributeName="height" values="17;6;19;8;17" dur="0.85s" repeatCount="indefinite" /><animate attributeName="y" values="2.5;13;1;11;2.5" dur="0.85s" repeatCount="indefinite" /></rect>
                                <rect x="12" y="7" width="2.4" height="10" rx="1.2" fill="#ffffff" style={{ filter: 'drop-shadow(0 0 3px rgba(255,255,255,0.85))' }}><animate attributeName="height" values="7;18;4;15;7" dur="1.1s" repeatCount="indefinite" /><animate attributeName="y" values="12;2;15;4;12" dur="1.1s" repeatCount="indefinite" /></rect>
                                <rect x="16.5" y="4" width="2.4" height="14" rx="1.2" fill="#ffffff" style={{ filter: 'drop-shadow(0 0 3px rgba(255,255,255,0.85))' }}><animate attributeName="height" values="13;5;16;6;13" dur="0.95s" repeatCount="indefinite" /><animate attributeName="y" values="5.5;13.5;2.5;12;5.5" dur="0.95s" repeatCount="indefinite" /></rect>
                            </svg>
                        </div>
                    </Show>
                    <Show when={!props.isPlaying && props.nowPlayingTrack && !props.isSelf}>
                        <div class="absolute inset-0 m-auto rounded-full flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity z-30" style={{ width: `${Math.round(avatarSize() * 0.65)}px`, height: `${Math.round(avatarSize() * 0.65)}px`, background: 'rgba(0, 0, 0, 0.55)' }}>
                            <span class="i-carbon-play-filled-alt text-white text-xs ml-0.5" />
                        </div>
                    </Show>
                </div>

                {/* 3. 星环前半段实线与正面公转文字 */}
                <Show when={hasRing()}>
                    <svg viewBox={`0 0 ${svgWidth()} ${svgHeight()}`} class="absolute inset-0 w-full h-full pointer-events-none overflow-visible" style={{ transform: 'rotate(-12deg)', 'z-index': 20 }}>
                        <defs><path id={frontOrbitPathId()} d={frontOrbitD()} fill="none" /></defs>
                        <path d={frontOrbitD()} fill="none" stroke={trackColor()} stroke-width="4.2" stroke-linecap="round" stroke-opacity="0.18" />
                        <path d={frontOrbitD()} fill="none" stroke="#ffffff" stroke-width={isR1() ? '2.8' : '2.4'} stroke-linecap="round" stroke-opacity="0.72" />
                        <path d={frontOrbitD()} fill="none" stroke={trackColor()} stroke-width={isR1() ? '1.8' : '1.5'} stroke-linecap="round" stroke-opacity="0.92" style={{ filter: isR1() ? `drop-shadow(0 0 4px ${trackColor()})` : 'drop-shadow(0 1px 2px rgba(0,0,0,0.4))' }} />
                        <text font-size={titleFontSize()} font-weight="800" fill="#ffffff" letter-spacing={titleLetterSpacing()} dy={isMobile() ? '4' : '4.5'} style={{ filter: 'drop-shadow(0 1px 2px rgba(0, 0, 0, 0.95))' }}>
                            <textPath ref={frontTextPathRef} href={`#${frontOrbitPathId()}`} startOffset={`-${textPct()}%`}>{formattedTitle()}</textPath>
                        </text>
                        {/* 双子星伴星节点：基于椭圆参数方程严格沿星轨平滑公转，零跑偏 */}
                        <Show when={props.companionAvatarUrl}>
                            <g
                                ref={satGroupRef}
                                transform={`translate(${(cx() - rx()).toFixed(2)}, ${cy().toFixed(2)})`}
                                class="cursor-pointer pointer-events-auto"
                                onClick={(e) => { e.stopPropagation(); props.onDisconnectSync?.(); }}
                            >
                                <circle r={isMobile() ? 7.5 : 9.5} fill="none" stroke="#ec4899" stroke-width="1.5" opacity="0.9" style={{ filter: 'drop-shadow(0 0 5px #ec4899)' }}>
                                    <animate attributeName="r" values={isMobile() ? "6.5;8.5;6.5" : "8.5;11;8.5"} dur="1.8s" repeatCount="indefinite" />
                                </circle>
                                <clipPath id={`sat-${instanceId}`}><circle r={isMobile() ? 6.5 : 8.5} cx="0" cy="0" /></clipPath>
                                <circle r={isMobile() ? 6.5 : 8.5} cx="0" cy="0" fill="#374151" />
                                <image href={props.companionAvatarUrl} x={isMobile() ? -6.5 : -8.5} y={isMobile() ? -6.5 : -8.5} width={isMobile() ? 13 : 17} height={isMobile() ? 13 : 17} clip-path={`url(#sat-${instanceId})`} preserveAspectRatio="xMidYMid slice" />
                                <title>{`与 ${props.companionNickname || 'TA'} 同频中 · 点击断开连麦`}</title>
                            </g>
                        </Show>
                    </svg>
                </Show>
            </div>

            <Show when={props.nickname && !props.compact}>
                <span
                    class={`font-bold truncate text-center mt-1 mb-0.5 tracking-wide text-white ${isR1() ? 'text-[11px] md:text-xs font-extrabold max-w-[80px] md:max-w-[110px]' : 'text-[10.5px] md:text-xs max-w-[72px] md:max-w-[100px]'}`}
                    style={{ 'text-shadow': '0 1px 3px rgba(0,0,0,0.85)' }}
                >
                    {props.nickname}
                </span>
            </Show>

            <Show when={props.activeTitle && !props.hideSubtitleBadge}>
                <div
                    class="inline-flex items-center gap-1 px-1.5 py-0.2 rounded-md text-[9px] font-bold border my-0.5 shadow-xs whitespace-nowrap text-white"
                    style={{ 'background-color': props.titleColor || '#f59e0b', 'border-color': 'rgba(255,255,255,0.2)' }}
                >
                    <span class={`${normalizedTitleIcon()} text-[8.5px]`} />
                    <span>{props.activeTitle}</span>
                    <Show when={props.isOfficialTitle}>
                        <span class="text-[8px] px-0.8 py-0.1 rounded bg-[rgba(255,255,255,0.25)] font-normal">官</span>
                    </Show>
                </div>
            </Show>

            <Show when={props.amountYuan !== undefined && !props.compact}>
                <span class="text-[9.5px] md:text-[11px] text-amber-500 font-mono font-bold whitespace-nowrap mb-0.5">¥{props.amountYuan?.toFixed(2)}</span>
            </Show>
            <Show when={props.quote && !props.compact}>
                <p class="text-[11px] text-[var(--text-secondary,#6b7280)] italic font-light text-center px-2 line-clamp-2 my-0.5">"{props.quote}"</p>
            </Show>
            <Show when={props.date && !props.compact}>
                <span class="text-[9px] text-[var(--text-muted,#9ca3af)] text-center font-mono mt-auto pt-0.5">{props.date}</span>
            </Show>
        </div>
    )
}
