import type { JSX } from 'solid-js'

export interface ShapeRenderArgs {
  uid: string
  amp: number
  cLight: string
  cDark: string
}

/** 职场梗 8 大专属 3D 盲盒造型（水豚喝茶/暴躁键盘/皇冠老板/墨镜乱回/抱咸鱼/闪电超人/莲花佛系/安全帽赶工） */
export function renderWorkShape(key: string, args: ShapeRenderArgs): JSX.Element | null {
  const { uid, amp } = args
  const mouthOpen = (2.5 + amp * 5.5).toFixed(2)

  switch (key) {
    case 'w1':
    case '喝茶长叹':
      return (
        <g>
          {/* 水豚扁圆小耳 */}
          <ellipse cx="26" cy="24" rx="7" ry="5" transform="rotate(-20 26 24)" fill={`url(#body-${uid})`} />
          <ellipse cx="74" cy="24" rx="7" ry="5" transform="rotate(20 74 24)" fill={`url(#body-${uid})`} />
          {/* 憨厚微胖头型 */}
          <rect x="17" y="18" width="66" height="58" rx="28" fill={`url(#body-${uid})`} />
          <ellipse cx="38" cy="26" rx="14" ry="5" fill="#fff" fill-opacity="0.4" />
          {/* 厌世半睁死鱼眼 */}
          <path d="M29 41 L43 41" stroke="#0f172a" stroke-width="3" stroke-linecap="round" />
          <path d="M31 41 A5 5 0 0 0 41 41 Z" fill="#0f172a" />
          <path d="M57 41 L71 41" stroke="#0f172a" stroke-width="3" stroke-linecap="round" />
          <path d="M59 41 A5 5 0 0 0 69 41 Z" fill="#0f172a" />
          {/* 长叹小嘴 + 呼出白气 */}
          <ellipse cx="50" cy="54" rx="4.5" ry={mouthOpen} fill="#0f172a" />
          <path d="M56 54 Q66 50 70 43" fill="none" stroke="#e0f2fe" stroke-width="2.5" stroke-linecap="round" opacity="0.85" />
          {/* 立体热茶马克杯 + 袅袅热气 */}
          <path d="M54 62 H78 V79 A6 6 0 0 1 72 85 H60 A6 6 0 0 1 54 79 Z" fill="#ffffff" stroke="#0284c7" stroke-width="2" />
          <path d="M78 66 C85 66 85 78 78 78" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" />
          <ellipse cx="66" cy="62" rx="12" ry="3" fill="#86efac" />
          <path d="M62 56 Q60 50 64 46 M69 55 Q72 49 68 44" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.9" />
        </g>
      )

    case 'w2':
    case '键盘冒烟':
      return (
        <g>
          {/* 小恶魔尖角 */}
          <path d="M24 27 L18 10 L35 20 Z" fill="#dc2626" />
          <path d="M76 27 L82 10 L65 20 Z" fill="#dc2626" />
          <circle cx="50" cy="44" r="31" fill={`url(#body-${uid})`} />
          <ellipse cx="39" cy="24" rx="11" ry="4.5" transform="rotate(-20 39 24)" fill="#fff" fill-opacity="0.4" />
          {/* 喷火怒眉眼 */}
          <path d="M29 36 L44 42" stroke="#0f172a" stroke-width="3.2" stroke-linecap="round" />
          <path d="M71 36 L56 42" stroke="#0f172a" stroke-width="3.2" stroke-linecap="round" />
          <circle cx="38" cy="45" r="4" fill="#fff" />
          <circle cx="38" cy="45" r="2" fill="#dc2626" />
          <circle cx="62" cy="45" r="4" fill="#fff" />
          <circle cx="62" cy="45" r="2" fill="#dc2626" />
          <path d="M40 57 Q50 51 60 57" fill="none" stroke="#0f172a" stroke-width="3" stroke-linecap="round" />
          {/* 立体倾斜机械键盘 + 冒烟 */}
          <polygon points="16,72 84,72 90,89 10,89" fill="#334155" stroke="#0f172a" stroke-width="1.8" />
          <rect x="20" y="75" width="10" height="5" rx="1" fill="#f8fafc" />
          <rect x="33" y="75" width="10" height="5" rx="1" fill="#f8fafc" />
          <rect x="46" y="75" width="10" height="5" rx="1" fill="#f8fafc" />
          <rect x="59" y="75" width="10" height="5" rx="1" fill="#f8fafc" />
          <rect x="72" y="75" width="8" height="5" rx="1" fill="#f97316" />
          <rect x="28" y="82" width="44" height="4.5" rx="1.5" fill="#cbd5e1" />
          {/* 浓烟 */}
          <circle cx="78" cy="62" r={5 + amp * 3} fill="#94a3b8" opacity="0.85" />
          <circle cx="84" cy="51" r={6 + amp * 3} fill="#cbd5e1" opacity="0.75" />
          <circle cx="76" cy="42" r="4" fill="#e2e8f0" opacity="0.7" />
        </g>
      )

    case 'w3':
    case '老板英明':
      return (
        <g>
          {/* 闪亮金色皇冠 */}
          <polygon points="30,24 34,7 45,17 50,5 55,17 66,7 70,24" fill="#fde047" stroke="#b45309" stroke-width="1.8" stroke-linejoin="round" />
          <circle cx="50" cy="49" r="32" fill={`url(#body-${uid})`} />
          <ellipse cx="38" cy="29" rx="12" ry="5" transform="rotate(-22 38 29)" fill="#fff" fill-opacity="0.45" />
          {/* 星星崇拜眼 */}
          <polygon points="37,39 39,44 44,44 40,47 41,52 37,49 33,52 34,47 30,44 35,44" fill="#fef08a" stroke="#0f172a" stroke-width="1.2" />
          <polygon points="63,39 65,44 70,44 66,47 67,52 63,49 59,52 60,47 56,44 61,44" fill="#fef08a" stroke="#0f172a" stroke-width="1.2" />
          {/* 灿烂大笑 */}
          <path d="M38 58 Q50 69 62 58 Z" fill="#be123c" stroke="#0f172a" stroke-width="1.6" />
          {/* 竖起大拇指 */}
          <g transform={`translate(76 62) scale(${(1 + amp * 0.2).toFixed(2)})`}>
            <rect x="-8" y="-4" width="16" height="18" rx="5" fill="#fde68a" stroke="#b45309" stroke-width="1.8" />
            <path d="M-2 -4 L-2 -15 A3 3 0 0 1 4 -15 L4 -4" fill="#fde68a" stroke="#b45309" stroke-width="1.8" />
          </g>
        </g>
      )

    case 'w4':
    case '已读乱回':
      return (
        <g>
          {/* 机智小狐狸/柴犬尖耳 */}
          <polygon points="21,35 23,11 40,24" fill={`url(#body-${uid})`} />
          <polygon points="79,35 77,11 60,24" fill={`url(#body-${uid})`} />
          <circle cx="50" cy="50" r="32" fill={`url(#body-${uid})`} />
          {/* 酷炫渐变墨镜 */}
          <rect x="22" y="37" width="24" height="14" rx="4" fill="#0f172a" stroke="#e2e8f0" stroke-width="1.6" />
          <rect x="54" y="37" width="24" height="14" rx="4" fill="#0f172a" stroke="#e2e8f0" stroke-width="1.6" />
          <line x1="46" y1="42" x2="54" y2="42" stroke="#e2e8f0" stroke-width="2.5" />
          <line x1="26" y1="40" x2="34" y2="48" stroke="#ffffff" stroke-width="2" opacity="0.6" />
          <line x1="58" y1="40" x2="66" y2="48" stroke="#ffffff" stroke-width="2" opacity="0.6" />
          {/* 邪魅歪嘴笑 */}
          <path d="M39 62 Q53 67 65 56" fill="none" stroke="#0f172a" stroke-width="3" stroke-linecap="round" />
          {/* 飘出“OK”气泡 */}
          <g transform="translate(76 16)">
            <rect x="-12" y="-9" width="24" height="16" rx="7" fill="#ffffff" stroke="#7c3aed" stroke-width="1.6" />
            <text x="0" y="2.5" text-anchor="middle" font-size="8.5" font-weight="800" fill="#7c3aed">OK</text>
          </g>
        </g>
      )

    case 'w5':
    case '摸鱼心切':
      return (
        <g>
          <circle cx="50" cy="46" r="31" fill={`url(#body-${uid})`} />
          <ellipse cx="38" cy="26" rx="12" ry="5" transform="rotate(-22 38 26)" fill="#fff" fill-opacity="0.45" />
          {/* 偷瞄斜眼 */}
          <circle cx="38" cy="42" r="5.5" fill="#ffffff" />
          <circle cx="40.5" cy="42" r="2.8" fill="#0f172a" />
          <circle cx="62" cy="42" r="5.5" fill="#ffffff" />
          <circle cx="64.5" cy="42" r="2.8" fill="#0f172a" />
          <path d="M43 54 Q50 58 57 54" fill="none" stroke="#0f172a" stroke-width="2.6" stroke-linecap="round" />
          {/* 怀抱立体蓝尾小咸鱼 */}
          <g transform={`translate(50 75) rotate(${(-8 + amp * 12).toFixed(1)})`}>
            <ellipse cx="0" cy="0" rx="22" ry="9" fill="#38bdf8" stroke="#0369a1" stroke-width="1.8" />
            <polygon points="-20,0 -30,-7 -30,7" fill="#0284c7" stroke="#0369a1" stroke-width="1.4" />
            <circle cx="13" cy="-2" r="2.4" fill="#ffffff" />
            <circle cx="13.5" cy="-2" r="1.2" fill="#0f172a" />
            <path d="M4 2 Q8 5 11 2" fill="none" stroke="#0369a1" stroke-width="1.4" />
          </g>
          {/* 水泡 */}
          <circle cx="84" cy="30" r="4" fill="#e0f2fe" stroke="#38bdf8" stroke-width="1.2" />
          <circle cx="88" cy="20" r="2.5" fill="#e0f2fe" stroke="#38bdf8" stroke-width="1.2" />
        </g>
      )

    case 'w6':
    case '下班闪现':
      return (
        <g>
          {/* 红色超人披风 */}
          <path d="M22 54 L6 86 L46 78 Z" fill="#ef4444" stroke="#991b1b" stroke-width="1.5" />
          {/* 速度线 */}
          <line x1="6" y1="32" x2="22" y2="32" stroke="#93c5fd" stroke-width="3" stroke-linecap="round" />
          <line x1="2" y1="45" x2="18" y2="45" stroke="#93c5fd" stroke-width="3" stroke-linecap="round" />
          <circle cx="54" cy="48" r="30" fill={`url(#body-${uid})`} />
          {/* 金色闪电护目镜 */}
          <polygon points="28,36 78,36 74,49 32,49" fill="#fde047" stroke="#b45309" stroke-width="1.8" />
          <circle cx="44" cy="43" r="3" fill="#0f172a" />
          <circle cx="64" cy="43" r="3" fill="#0f172a" />
          <path d="M44 58 Q54 67 64 58" fill="none" stroke="#0f172a" stroke-width="3" stroke-linecap="round" />
          {/* 胸前闪电徽章 */}
          <polygon points="56,68 48,78 55,78 51,89 63,76 56,76" fill="#fde047" stroke="#b45309" stroke-width="1.3" />
        </g>
      )

    case 'w7':
    case '我佛了':
      return (
        <g>
          {/* 金色佛光大光环 */}
          <circle cx="50" cy="42" r="39" fill="none" stroke="#fde047" stroke-width="3" stroke-dasharray="5 3" opacity="0.9" />
          <ellipse cx="50" cy="12" rx="17" ry="4.5" fill="none" stroke="#facc15" stroke-width="2.8" />
          {/* 莲花底座 */}
          <path d="M22 80 Q35 68 50 82 Q65 68 78 80 Q65 90 50 88 Q35 90 22 80 Z" fill="#f472b6" stroke="#be185d" stroke-width="1.5" />
          <circle cx="50" cy="47" r="29" fill={`url(#body-${uid})`} />
          {/* 眉心朱砂 + 慈祥闭目 */}
          <circle cx="50" cy="36" r="2.2" fill="#dc2626" />
          <path d="M33 46 Q39 51 45 46" fill="none" stroke="#0f172a" stroke-width="2.6" stroke-linecap="round" />
          <path d="M55 46 Q61 51 67 46" fill="none" stroke="#0f172a" stroke-width="2.6" stroke-linecap="round" />
          <path d="M43 58 Q50 62 57 58" fill="none" stroke="#0f172a" stroke-width="2.4" stroke-linecap="round" />
          {/* 双手合十 */}
          <polygon points="44,78 50,62 56,78" fill="#fef3c7" stroke="#b45309" stroke-width="1.5" />
        </g>
      )

    case 'w8':
    case '正在赶工':
      return (
        <g>
          <circle cx="50" cy="52" r="30" fill={`url(#body-${uid})`} />
          {/* 黄色工程安全帽 */}
          <path d="M21 40 C21 16 79 16 79 40 Z" fill="#facc15" stroke="#a16207" stroke-width="1.8" />
          <rect x="16" y="38" width="68" height="6" rx="3" fill="#eab308" stroke="#a16207" stroke-width="1.5" />
          <rect x="46" y="21" width="8" height="17" rx="2" fill="#fef08a" />
          {/* 认真流汗豆豆眼 */}
          <circle cx="38" cy="53" r="4.2" fill="#0f172a" />
          <circle cx="36.8" cy="51.5" r="1.4" fill="#fff" />
          <circle cx="62" cy="53" r="4.2" fill="#0f172a" />
          <circle cx="60.8" cy="51.5" r="1.4" fill="#fff" />
          <path d="M43 65 L57 65" stroke="#0f172a" stroke-width="2.8" stroke-linecap="round" />
          {/* 汗滴 */}
          <path d="M75 46 Q81 53 75 58 Q69 53 75 46 Z" fill="#38bdf8" stroke="#0284c7" stroke-width="1.2" />
          {/* 立体小扳手 */}
          <g transform={`translate(76 74) rotate(${(-25 + amp * 30).toFixed(1)})`}>
            <rect x="-4" y="-14" width="8" height="24" rx="3" fill="#cbd5e1" stroke="#475569" stroke-width="1.6" />
            <circle cx="0" cy="-14" r="6" fill="#cbd5e1" stroke="#475569" stroke-width="1.6" />
            <rect x="-2.5" y="-20" width="5" height="7" fill="#ffffff" />
          </g>
        </g>
      )

    default:
      return null
  }
}
