import type { JSX } from 'solid-js'
import type { ShapeRenderArgs } from './workShapes'

/** 治愈系 8 大专属 3D 盲盒造型（粉猫呼噜/嘟嘴啵啵/垂耳委屈/比心/派对转圈/摸头杀/元气发带/融化布丁） */
export function renderCuteShape(key: string, args: ShapeRenderArgs): JSX.Element | null {
  const { uid, amp } = args

  switch (key) {
    case 'c1':
    case '小猫呼噜':
      return (
        <g>
          {/* 尖尖粉嫩猫耳 */}
          <polygon points="19,40 21,12 41,25" fill={`url(#body-${uid})`} />
          <polygon points="24,34 25,18 36,26" fill="#fda4af" />
          <polygon points="81,40 79,12 59,25" fill={`url(#body-${uid})`} />
          <polygon points="76,34 75,18 64,26" fill="#fda4af" />
          <circle cx="50" cy="52" r="32" fill={`url(#body-${uid})`} />
          {/* 享受弯眼 + 猫咪 W 嘴 + 胡须 */}
          <path d="M31 48 Q37 42 43 48" fill="none" stroke="#0f172a" stroke-width="2.8" stroke-linecap="round" />
          <path d="M57 48 Q63 42 69 48" fill="none" stroke="#0f172a" stroke-width="2.8" stroke-linecap="round" />
          <path d="M42 58 Q46 63 50 58 Q54 63 58 58" fill="none" stroke="#0f172a" stroke-width="2.4" stroke-linecap="round" />
          <line x1="16" y1="53" x2="27" y2="55" stroke="#0f172a" stroke-width="1.8" stroke-linecap="round" />
          <line x1="84" y1="53" x2="73" y2="55" stroke="#0f172a" stroke-width="1.8" stroke-linecap="round" />
          {/* 呼噜音符 */}
          <text x="79" y="24" font-size="16" font-weight="900" fill="#f43f5e">♪</text>
        </g>
      )

    case 'c2':
    case '清脆啵啵':
      return (
        <g>
          <circle cx="48" cy="52" r="32" fill={`url(#body-${uid})`} />
          <ellipse cx="37" cy="31" rx="12" ry="5" transform="rotate(-22 37 31)" fill="#fff" fill-opacity="0.45" />
          <path d="M31 46 Q37 41 43 46" fill="none" stroke="#0f172a" stroke-width="2.8" stroke-linecap="round" />
          <circle cx="60" cy="46" r="4.5" fill="#0f172a" />
          <circle cx="58.5" cy="44" r="1.6" fill="#fff" />
          {/* 嘟起 3 字小嘴 */}
          <path d="M46 57 Q53 59 47 62 Q53 65 46 67" fill="none" stroke="#be123c" stroke-width="2.8" stroke-linecap="round" />
          {/* 飞出的立体小红心 */}
          <path
            d={`M78 ${36 - amp * 6} C74 32 70 29 73 25 C75 23 77 24 78 26 C79 24 81 23 83 25 C86 29 82 32 78 ${36 - amp * 6} Z`}
            fill="#f43f5e"
            stroke="#ffffff"
            stroke-width="1.5"
          />
        </g>
      )

    case 'c3':
    case '委屈巴巴':
      return (
        <g>
          {/* 垂耳小兔长耳 */}
          <ellipse cx="19" cy="54" rx="8" ry="20" transform="rotate(14 19 54)" fill={`url(#body-${uid})`} />
          <ellipse cx="81" cy="54" rx="8" ry="20" transform="rotate(-14 81 54)" fill={`url(#body-${uid})`} />
          <circle cx="50" cy="48" r="30" fill={`url(#body-${uid})`} />
          {/* 水汪汪大泪眼 */}
          <circle cx="38" cy="46" r="6.5" fill="#0f172a" />
          <circle cx="36" cy="43.5" r="2.4" fill="#ffffff" />
          <circle cx="40" cy="49" r="2.2" fill="#93c5fd" />
          <circle cx="62" cy="46" r="6.5" fill="#0f172a" />
          <circle cx="60" cy="43.5" r="2.4" fill="#ffffff" />
          <circle cx="64" cy="49" r="2.2" fill="#93c5fd" />
          {/* 八字委屈眉 + 瘪嘴 */}
          <path d="M30 37 L42 34 M70 37 L58 34" stroke="#0f172a" stroke-width="2.4" stroke-linecap="round" />
          <path d="M43 62 Q50 56 57 62" fill="none" stroke="#0f172a" stroke-width="2.6" stroke-linecap="round" />
        </g>
      )

    case 'c4':
    case '比心爱你':
      return (
        <g>
          <circle cx="50" cy="46" r="30" fill={`url(#body-${uid})`} />
          <ellipse cx="38" cy="26" rx="11" ry="4.5" transform="rotate(-22 38 26)" fill="#fff" fill-opacity="0.45" />
          {/* 爱心眼 */}
          <path d="M38 48 C34 44 31 41 33 38 C35 36 37 37 38 39 C39 37 41 36 43 38 C45 41 42 44 38 48 Z" fill="#f43f5e" />
          <path d="M62 48 C58 44 55 41 57 38 C59 36 61 37 62 39 C63 37 65 36 67 38 C69 41 66 44 62 48 Z" fill="#f43f5e" />
          <path d="M42 56 Q50 63 58 56" fill="none" stroke="#0f172a" stroke-width="2.6" stroke-linecap="round" />
          {/* 双手捧出大红心 */}
          <path
            d={`M50 ${87} C38 77 32 70 36 63 C40 58 46 60 50 65 C54 60 60 58 64 63 C68 70 62 77 50 87 Z`}
            fill="#f43f5e"
            stroke="#ffffff"
            stroke-width="2"
          />
        </g>
      )

    case 'c5':
    case '开心转圈':
      return (
        <g>
          {/* 派对尖顶帽 */}
          <polygon points="35,28 50,4 65,28" fill="#ec4899" stroke="#ffffff" stroke-width="1.6" />
          <circle cx="50" cy="5" r="4" fill="#fde047" />
          <circle cx="50" cy="52" r="30" fill={`url(#body-${uid})`} />
          <path d="M32 48 Q38 42 44 48" fill="none" stroke="#0f172a" stroke-width="3" stroke-linecap="round" />
          <path d="M56 48 Q62 42 68 48" fill="none" stroke="#0f172a" stroke-width="3" stroke-linecap="round" />
          <path d="M39 58 Q50 70 61 58 Z" fill="#f43f5e" stroke="#0f172a" stroke-width="1.6" />
          {/* 彩色纸屑 */}
          <rect x="14" y="28" width="6" height="6" rx="1" transform="rotate(25 14 28)" fill="#38bdf8" />
          <rect x="80" y="30" width="6" height="6" rx="1" transform="rotate(-20 80 30)" fill="#a855f7" />
          <circle cx="18" cy="68" r="3" fill="#4ade80" />
          <circle cx="82" cy="66" r="3" fill="#f43f5e" />
        </g>
      )

    case 'c6':
    case '求摸头':
      return (
        <g>
          <circle cx="50" cy="56" r="30" fill={`url(#body-${uid})`} />
          <path d="M33 54 Q39 48 45 54" fill="none" stroke="#0f172a" stroke-width="2.8" stroke-linecap="round" />
          <path d="M55 54 Q61 48 67 54" fill="none" stroke="#0f172a" stroke-width="2.8" stroke-linecap="round" />
          <path d="M44 65 Q50 70 56 65" fill="none" stroke="#0f172a" stroke-width="2.5" stroke-linecap="round" />
          {/* 头顶温柔大手轻抚 */}
          <g transform={`translate(50 ${(21 + amp * 5).toFixed(1)})`}>
            <ellipse cx="0" cy="0" rx="18" ry="8" fill="#fed7aa" stroke="#ea580c" stroke-width="1.8" />
            <path d="M-12 2 Q-12 9 -7 9 M-4 3 Q-4 10 1 10 M4 3 Q4 10 9 10" fill="none" stroke="#ea580c" stroke-width="1.6" stroke-linecap="round" />
          </g>
        </g>
      )

    case 'c7':
    case '元气满满':
      return (
        <g>
          <circle cx="50" cy="50" r="30" fill={`url(#body-${uid})`} />
          {/* 红色热血发带 */}
          <path d="M21 39 Q50 32 79 39 L78 46 Q50 39 22 46 Z" fill="#ef4444" stroke="#991b1b" stroke-width="1.4" />
          <polygon points="77,41 90,34 86,44" fill="#ef4444" />
          <circle cx="38" cy="53" r="4.5" fill="#0f172a" />
          <circle cx="36.5" cy="51" r="1.6" fill="#fff" />
          <circle cx="62" cy="53" r="4.5" fill="#0f172a" />
          <circle cx="60.5" cy="51" r="1.6" fill="#fff" />
          <path d="M40 62 Q50 71 60 62 Z" fill="#f43f5e" stroke="#0f172a" stroke-width="1.6" />
          {/* 举起小拳头 + 闪电 */}
          <circle cx="80" cy="68" r="8" fill="#fef3c7" stroke="#15803d" stroke-width="1.8" />
          <polygon points="18,16 12,26 17,26 14,35 23,23 18,23" fill="#fde047" stroke="#ca8a04" stroke-width="1" />
        </g>
      )

    case 'c8':
    case '心化掉了':
      return (
        <g>
          {/* 融化成草莓布丁状的软萌轮廓 */}
          <path
            d="M18 76 C14 76 12 66 20 62 C20 34 32 22 50 22 C68 22 80 34 80 62 C88 66 86 76 82 76 C74 76 70 84 62 80 C55 76 46 86 38 80 C30 75 24 76 18 76 Z"
            fill={`url(#body-${uid})`}
          />
          <ellipse cx="40" cy="34" rx="12" ry="5" transform="rotate(-20 40 34)" fill="#fff" fill-opacity="0.45" />
          <path d="M33 48 Q39 54 45 48" fill="none" stroke="#0f172a" stroke-width="2.6" stroke-linecap="round" />
          <path d="M55 48 Q61 54 67 48" fill="none" stroke="#0f172a" stroke-width="2.6" stroke-linecap="round" />
          <path d="M45 60 Q50 65 55 60" fill="none" stroke="#0f172a" stroke-width="2.4" stroke-linecap="round" />
          <circle cx="76" cy="84" r="3.5" fill="#e879f9" />
          <path d="M50 18 C47 15 44 12 46 10 C48 8 49 9 50 11 C51 9 52 8 54 10 C56 12 53 15 50 18 Z" fill="#f43f5e" />
        </g>
      )

    default:
      return null
  }
}
