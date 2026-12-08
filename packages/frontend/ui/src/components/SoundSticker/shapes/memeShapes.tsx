import type { JSX } from 'solid-js'
import type { ShapeRenderArgs } from './workShapes'

/** 神回复 8 大专属 3D 盲盒造型（大问号/放大镜/驱魔符/比6老六/火箭起飞/螺旋地震/珍珠蚌哭/捧脸好家伙） */
export function renderMemeShape(key: string, args: ShapeRenderArgs): JSX.Element | null {
  const { uid, amp } = args
  const mouthOpen = (2.5 + amp * 5.5).toFixed(2)

  switch (key) {
    case 'm1':
    case '你没事吧':
      return (
        <g transform="rotate(-8 50 50)">
          <circle cx="46" cy="52" r="30" fill={`url(#body-${uid})`} />
          <ellipse cx="36" cy="32" rx="11" ry="4.5" transform="rotate(-22 36 32)" fill="#fff" fill-opacity="0.45" />
          {/* 大小眼 + 歪嘴疑惑 */}
          <circle cx="35" cy="48" r="6" fill="#fff" stroke="#0f172a" stroke-width="1.5" />
          <circle cx="36" cy="48" r="2.6" fill="#0f172a" />
          <circle cx="57" cy="50" r="3.6" fill="#0f172a" />
          <path d="M40 64 Q47 60 54 64" fill="none" stroke="#0f172a" stroke-width="2.6" stroke-linecap="round" />
          {/* 巨大 3D 红色问号 */}
          <text
            x="78"
            y="42"
            font-size="34"
            font-weight="900"
            fill="#ef4444"
            stroke="#ffffff"
            stroke-width="2.5"
            paint-order="stroke"
          >
            ?
          </text>
        </g>
      )

    case 'm2':
    case '这合理吗':
      return (
        <g>
          <circle cx="44" cy="50" r="30" fill={`url(#body-${uid})`} />
          <path d="M29 38 Q35 33 41 38" fill="none" stroke="#0f172a" stroke-width="2.6" stroke-linecap="round" />
          <circle cx="35" cy="47" r="4" fill="#0f172a" />
          <ellipse cx="46" cy="63" rx="5" ry={mouthOpen} fill="#0f172a" />
          {/* 巨大放大镜贴在右眼 */}
          <circle cx="62" cy="47" r="14" fill="#e0f2fe" fill-opacity="0.6" stroke="#334155" stroke-width="3.5" />
          <circle cx="62" cy="47" r="7" fill="#0f172a" />
          <circle cx="60" cy="44" r="2.2" fill="#ffffff" />
          <line x1="72" y1="57" x2="86" y2="75" stroke="#334155" stroke-width="6" stroke-linecap="round" />
        </g>
      )

    case 'm3':
    case '退退退':
      return (
        <g>
          <circle cx="45" cy="52" r="30" fill={`url(#body-${uid})`} />
          <path d="M28 40 L42 45 M60 40 L48 45" stroke="#0f172a" stroke-width="3" stroke-linecap="round" />
          <circle cx="36" cy="48" r="3.5" fill="#0f172a" />
          <circle cx="54" cy="48" r="3.5" fill="#0f172a" />
          <ellipse cx="45" cy="63" rx="7" ry={3.5 + amp * 4} fill="#0f172a" />
          {/* 手举金色驱魔令符 */}
          <g transform={`translate(78 46) rotate(${(10 - amp * 16).toFixed(1)})`}>
            <rect x="-11" y="-22" width="22" height="44" rx="4" fill="#fef08a" stroke="#b91c1c" stroke-width="2" />
            <text x="0" y="5" text-anchor="middle" font-size="14" font-weight="900" fill="#dc2626">退</text>
          </g>
        </g>
      )

    case 'm4':
    case '服了老六':
      return (
        <g>
          <circle cx="46" cy="50" r="30" fill={`url(#body-${uid})`} />
          {/* 狡黠眯眼 + 挑眉 */}
          <path d="M29 44 Q36 39 43 44" fill="none" stroke="#0f172a" stroke-width="3" stroke-linecap="round" />
          <path d="M51 44 Q58 39 65 44" fill="none" stroke="#0f172a" stroke-width="3" stroke-linecap="round" />
          <path d="M36 58 Q48 66 60 56" fill="none" stroke="#0f172a" stroke-width="2.8" stroke-linecap="round" />
          {/* 立体“666”徽章手势 */}
          <g transform="translate(76 62)">
            <circle cx="0" cy="0" r="14" fill="#4f46e5" stroke="#ffffff" stroke-width="2" />
            <text x="0" y="5" text-anchor="middle" font-size="16" font-weight="900" fill="#fde047">6</text>
          </g>
        </g>
      )

    case 'm5':
    case '原地起飞':
      return (
        <g>
          {/* 底部喷射火焰 */}
          <path d="M36 74 L43 92 L50 78 L57 92 L64 74 Z" fill="#f97316" stroke="#fde047" stroke-width="1.5" />
          {/* 两侧推进火箭筒 */}
          <rect x="13" y="42" width="12" height="28" rx="6" fill="#ef4444" stroke="#991b1b" stroke-width="1.5" />
          <rect x="75" y="42" width="12" height="28" rx="6" fill="#ef4444" stroke="#991b1b" stroke-width="1.5" />
          <circle cx="50" cy="46" r="29" fill={`url(#body-${uid})`} />
          {/* 飞行员护目镜 */}
          <rect x="26" y="34" width="21" height="13" rx="6" fill="#1e293b" stroke="#e2e8f0" stroke-width="2" />
          <rect x="53" y="34" width="21" height="13" rx="6" fill="#1e293b" stroke="#e2e8f0" stroke-width="2" />
          <path d="M40 57 Q50 66 60 57" fill="none" stroke="#0f172a" stroke-width="3" stroke-linecap="round" />
        </g>
      )

    case 'm6':
    case '瞳孔地震':
      return (
        <g>
          <circle cx="50" cy="50" r="32" fill={`url(#body-${uid})`} />
          {/* 巨大惊恐眼眶 + 螺旋震颤瞳孔 */}
          <circle cx="36" cy="44" r="10.5" fill="#ffffff" stroke="#0f172a" stroke-width="2" />
          <circle cx="36" cy="44" r="6" fill="none" stroke="#9333ea" stroke-width="2" stroke-dasharray="4 2" />
          <circle cx="36" cy="44" r="2.4" fill="#0f172a" />

          <circle cx="64" cy="44" r="10.5" fill="#ffffff" stroke="#0f172a" stroke-width="2" />
          <circle cx="64" cy="44" r="6" fill="none" stroke="#9333ea" stroke-width="2" stroke-dasharray="4 2" />
          <circle cx="64" cy="44" r="2.4" fill="#0f172a" />

          {/* 波浪惊恐嘴 */}
          <path d="M36 65 Q43 60 50 65 Q57 70 64 65" fill="none" stroke="#0f172a" stroke-width="3" stroke-linecap="round" />
          {/* 地震裂纹线 */}
          <path d="M12 20 L20 26 L15 32 M88 20 L80 26 L85 32" fill="none" stroke="#ef4444" stroke-width="2.5" stroke-linecap="round" />
        </g>
      )

    case 'm7':
    case '蚌埠住了':
      return (
        <g>
          {/* 上下珍珠贝壳轮廓 */}
          <path d="M14 52 C14 18 86 18 86 52 Z" fill="#fef08a" stroke="#ca8a04" stroke-width="2" />
          <path d="M14 52 C14 82 86 82 86 52 Z" fill="#fde047" stroke="#ca8a04" stroke-width="2" />
          {/* 夹在中间的泪流满面珍珠球 */}
          <circle cx="50" cy="52" r="21" fill={`url(#body-${uid})`} />
          {/* 两行宽面条泪 */}
          <rect x="33" y="49" width="7" height="24" rx="3" fill="#38bdf8" opacity="0.88" />
          <rect x="60" y="49" width="7" height="24" rx="3" fill="#38bdf8" opacity="0.88" />
          <path d="M32 45 L41 49 M68 45 L59 49" stroke="#0f172a" stroke-width="2.8" stroke-linecap="round" />
          <ellipse cx="50" cy="60" rx="5" ry={mouthOpen} fill="#0f172a" />
        </g>
      )

    case 'm8':
    case '好家伙':
      return (
        <g>
          <circle cx="50" cy="48" r="31" fill={`url(#body-${uid})`} />
          <ellipse cx="38" cy="28" rx="12" ry="4.5" transform="rotate(-22 38 28)" fill="#fff" fill-opacity="0.45" />
          {/* 挑眉惊叹眼 */}
          <circle cx="38" cy="42" r="5" fill="#0f172a" />
          <circle cx="36.5" cy="40" r="1.8" fill="#fff" />
          <circle cx="62" cy="42" r="5" fill="#0f172a" />
          <circle cx="60.5" cy="40" r="1.8" fill="#fff" />
          <ellipse cx="50" cy="58" rx="7.5" ry={4 + amp * 4} fill="#be123c" stroke="#0f172a" stroke-width="1.8" />
          {/* 双手捧脸 */}
          <circle cx="22" cy="60" r="9" fill="#fef3c7" stroke="#16a34a" stroke-width="1.6" />
          <circle cx="78" cy="60" r="9" fill="#fef3c7" stroke="#16a34a" stroke-width="1.6" />
          {/* 爆闪星 */}
          <polygon points="82,16 84,22 90,22 85,26 87,32 82,28 77,32 79,26 74,22 80,22" fill="#fde047" />
        </g>
      )

    default:
      return null
  }
}
