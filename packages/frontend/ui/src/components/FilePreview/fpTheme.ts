/**
 * FilePreview 浅色毛玻璃主题：全屏一层 frosted overlay，子区域用半透明玻璃而非实心白卡
 */
const glass = {
  border: 'border border-[rgba(15,23,42,0.08)]',
  surface:
    'bg-[rgba(255,255,255,0.38)] backdrop-blur-md border border-[rgba(15,23,42,0.08)]',
  surfaceStrong:
    'bg-[rgba(255,255,255,0.72)] backdrop-blur-md border border-[rgba(15,23,42,0.08)]',
  surfaceSoft:
    'bg-[rgba(255,255,255,0.22)] backdrop-blur-sm border border-[rgba(15,23,42,0.06)]',
  hover: 'hover:bg-[rgba(255,255,255,0.55)]',
} as const;

export const fpTheme = {
  root: 'xm-file-preview fixed inset-0 flex flex-col bg-[rgba(255,255,255,0.52)] backdrop-blur-xl pywebview-no-drag drag-ignore select-none min-h-0',
  /** 三段式顶栏：标题与关闭同高垂直居中，无实心背景 */
  headerBar:
    'relative z-30 shrink-0 w-full flex items-center justify-between gap-3 px-4 sm:px-5 min-h-[52px] pointer-events-auto cursor-move',
  /** 视频/音频没有底栏，底部留白与顶栏同高，画面在窗口里上下对称 */
  mediaStageBottom: 'pb-[52px]',
  headerTitleRow: 'flex min-w-0 flex-1 items-center gap-2 pr-2',
  chipMeta: 'text-[10px] font-mono font-bold text-[var(--text-secondary,#6b7280)] shrink-0 tabular-nums',
  closeBtn:
    'shrink-0 w-9 h-9 rounded-full flex items-center justify-center border-0 bg-transparent active:scale-95 text-[var(--text-secondary,#6b7280)] hover:text-[var(--text-primary,#111827)] hover:bg-[var(--bg-hover,rgba(0,0,0,0.06))] transition-all cursor-pointer outline-none',
  toolbar: `absolute bottom-4 left-1/2 -translate-x-1/2 z-30 flex items-center justify-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full ${glass.surfaceStrong} shadow-xl text-[var(--text-primary,#111827)] text-xs select-none transition-all max-w-[min(95vw,calc(100%-2rem))] overflow-x-auto xm-scrollbar`,
  toolbarIconBtn:
    `w-7 h-7 rounded-full flex items-center justify-center ${glass.hover} active:scale-95 text-[var(--text-secondary,#6b7280)] hover:text-[var(--text-primary,#111827)] disabled:opacity-30 disabled:pointer-events-none cursor-pointer border-none bg-transparent transition-all shrink-0`,
  toolbarTextBtn:
    `px-1.5 py-0.5 rounded ${glass.hover} active:scale-95 font-mono text-[11px] font-bold text-[var(--text-primary,#111827)] cursor-pointer border-none bg-transparent transition-all whitespace-nowrap shrink-0`,
  toolbarDivider: 'w-[1px] h-3.5 bg-[rgba(15,23,42,0.12)] mx-0.5 shrink-0',
  toolbarPill:
    `h-7 sm:h-6 min-w-7 text-[11px] px-1.5 sm:px-2 flex items-center justify-center gap-1 rounded-full ${glass.surfaceSoft} ${glass.hover} text-[var(--text-primary,#111827)] cursor-pointer transition-all whitespace-nowrap shrink-0`,
  toolbarPillActive:
    'h-7 sm:h-6 min-w-7 text-[11px] px-1.5 sm:px-2 flex items-center justify-center gap-1 rounded-full cursor-pointer transition-all whitespace-nowrap shrink-0 !bg-[var(--brand)] text-white font-bold shadow-sm border-transparent hover:!bg-[var(--brand)] hover:!text-white hover:brightness-[1.06]',
  navBtn: `absolute top-1/2 -translate-y-1/2 z-30 w-11 h-11 rounded-full ${glass.surfaceStrong} ${glass.hover} active:scale-95 text-[var(--text-primary,#111827)] shadow-lg flex items-center justify-center transition-all cursor-pointer disabled:opacity-30 disabled:pointer-events-none`,
  navBtnLeft: 'left-4 sm:left-6',
  navBtnRight: 'right-4 sm:right-6',
  textPanel:
    'self-stretch w-full max-w-none h-[calc(100vh-9rem)] min-h-[280px] px-2 sm:px-4 py-2 sm:py-3 overflow-hidden flex flex-col bg-transparent border-0 shadow-none rounded-none',
  textPre:
    'text-xs sm:text-sm font-mono text-left px-1 sm:px-2 py-1 overflow-auto flex-1 min-h-0 whitespace-pre-wrap break-words w-full text-[var(--text-primary,#111827)] selection:bg-[var(--brand)] selection:text-white xm-scrollbar',
  unknownCard: `flex flex-col items-center gap-4 p-8 rounded-2xl ${glass.surface} shadow-lg max-w-md select-none`,
  unknownIcon: `w-20 h-20 rounded-2xl ${glass.surfaceSoft} text-[var(--text-secondary,#6b7280)] flex items-center justify-center text-5xl`,
  /** 文档/PDF/Office 等大视口：半透明壳，透出底层毛玻璃 */
  docRoot: `relative w-full h-full flex flex-col ${glass.surface} backdrop-blur-lg text-[var(--text-primary,#111827)] overflow-hidden rounded-xl shadow-lg select-none`,
  /** 小型卡片（位置/错误提示） */
  cardShell: `rounded-2xl ${glass.surface} backdrop-blur-lg shadow-xl overflow-hidden`,
  docHeader: `flex items-center justify-between px-4 py-2.5 ${glass.surfaceStrong} backdrop-blur-md border-b border-[rgba(15,23,42,0.08)] shrink-0 text-[var(--text-primary,#111827)]`,
  docTitle: 'text-xs font-semibold text-[var(--text-primary,#111827)] truncate',
  docMuted: 'text-[var(--text-secondary,#6b7280)]',
  controlCluster: `flex items-center gap-1 ${glass.surfaceSoft} px-2 py-0.5 rounded-lg`,
  controlBtn:
    'p-1 rounded text-[var(--text-secondary,#6b7280)] hover:bg-[rgba(255,255,255,0.45)] hover:text-[var(--text-primary,#111827)] disabled:opacity-30 cursor-pointer border-0 transition',
  canvas: 'bg-[rgba(255,255,255,0.2)] backdrop-blur-sm',
  ghostBtn: `flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-[var(--text-primary,#111827)] ${glass.surfaceSoft} ${glass.hover} transition cursor-pointer border-0`,
  ghostBtnPlain:
    'px-2 py-1 rounded text-xs text-[var(--text-primary,#111827)] hover:bg-[rgba(255,255,255,0.55)] transition cursor-pointer border-0 bg-transparent',
  outlineLink:
    'text-left text-xs py-1.5 px-2 rounded-lg truncate cursor-pointer border-0 bg-transparent text-[var(--text-primary,#111827)] hover:bg-[rgba(255,255,255,0.45)] transition',
  paperScroll:
    'flex-1 h-full min-w-0 overflow-y-auto overflow-x-hidden bg-[rgba(255,255,255,0.78)] backdrop-blur-md xm-scrollbar',
  paperBody:
    'relative w-full min-h-full px-4 py-6 sm:px-8 sm:py-10 text-[#1f2937] font-sans text-sm leading-relaxed',
  slideCanvas:
    'flex-1 min-h-0 flex items-center justify-center p-6 bg-[rgba(255,255,255,0.15)] backdrop-blur-sm border-y border-[rgba(15,23,42,0.06)]',
  input: `w-full ${glass.surfaceSoft} rounded-md pl-7 pr-3 py-1 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-brand border`,
  rowHover: 'hover:bg-[rgba(255,255,255,0.35)] transition-colors',
  tableBar: `flex items-center gap-2 px-3 py-1.5 ${glass.surfaceSoft} border-b border-[rgba(15,23,42,0.06)] shrink-0 select-none`,
  loadingVeil:
    'absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-[rgba(255,255,255,0.55)] backdrop-blur-sm text-[var(--text-primary)]',
  badge: `text-[11px] px-2 py-0.5 rounded-full ${glass.surfaceSoft} text-amber-700 font-mono`,
  slideCard: `relative w-full max-w-4xl aspect-video max-h-[75vh] rounded-2xl ${glass.surface} backdrop-blur-lg flex flex-col p-8 md:p-12 overflow-hidden shadow-xl`,
  filmstrip: `h-20 ${glass.surfaceSoft} border-t border-[rgba(15,23,42,0.06)] flex items-center gap-3 px-6 overflow-x-auto xm-scrollbar shrink-0`,
  drawer: `absolute inset-0 z-20 ${glass.surface} backdrop-blur-xl flex flex-col p-5`,
  codeBlock: `w-full h-full p-4 rounded-xl text-xs font-mono overflow-auto whitespace-pre-wrap break-all xm-scrollbar ${glass.surfaceSoft} text-[var(--text-primary)]`,
  sheetTabBar: `h-9 px-3 ${glass.surfaceSoft} border-t border-[rgba(15,23,42,0.08)] flex items-center gap-1 select-none overflow-x-auto xm-scrollbar shrink-0`,
  statusBar: `h-7 shrink-0 px-4 flex items-center justify-between border-t border-[rgba(15,23,42,0.08)] ${glass.surfaceSoft} text-[11px] text-[var(--text-secondary)]`,
  sidebar: `w-56 sm:w-64 h-full border-r border-[rgba(15,23,42,0.08)] ${glass.surfaceStrong} backdrop-blur-md flex flex-col p-3 overflow-y-auto shrink-0 select-none xm-scrollbar text-[var(--text-primary,#111827)]`,
  toolbarBtn: `w-6 h-6 rounded flex items-center justify-center text-[var(--text-secondary)] hover:bg-[rgba(255,255,255,0.45)] hover:text-[var(--text-primary)] cursor-pointer border-0 bg-transparent transition`,
  editorBar: `flex items-center justify-between px-3 py-1.5 ${glass.surfaceStrong} border-b border-[rgba(15,23,42,0.08)] select-none shrink-0 overflow-x-auto xm-scrollbar text-xs text-[var(--text-primary,#111827)]`,
} as const;