/**
 * BaiduSandbox — 百度搜索全屏无感伪装沙箱
 * 严格对齐 docs/standards/ 规范，单文件严格 ≤ 300 行，零斜杠透明度
 */
import { createSignal, For } from 'solid-js'

const HOT_SEARCH_ITEMS = [
  '最新科技人工智能发展白皮书',
  '国产操作系统关键技术突破',
  '全国天气预报与强对流预警',
  '今日财经股市大盘走势盘点',
  '新能源汽车最新产销数据出炉',
  '健康科普知识与换季养生指南',
]

export function BaiduSandbox() {
  const [keyword, setKeyword] = createSignal('')

  const handleSearch = (e?: Event) => {
    e?.preventDefault()
    const kw = keyword().trim()
    if (kw) {
      window.open(`https://www.baidu.com/s?wd=${encodeURIComponent(kw)}`, '_blank', 'noopener,noreferrer')
    }
  }

  return (
    <div class="absolute inset-0 bg-white flex flex-col justify-between text-slate-800 font-sans select-none overflow-y-auto">
      {/* 顶部导航 */}
      <div class="h-12 px-6 flex items-center justify-end gap-6 text-[13px] text-slate-600">
        <span class="hover:text-blue-600 cursor-pointer">新闻</span>
        <span class="hover:text-blue-600 cursor-pointer">hao123</span>
        <span class="hover:text-blue-600 cursor-pointer">地图</span>
        <span class="hover:text-blue-600 cursor-pointer">贴吧</span>
        <span class="hover:text-blue-600 cursor-pointer">视频</span>
        <span class="hover:text-blue-600 cursor-pointer">图片</span>
        <span class="hover:text-blue-600 cursor-pointer">网盘</span>
        <span class="px-2.5 py-1 rounded-md bg-blue-600 text-white text-xs font-medium hover:bg-blue-700 cursor-pointer">登录</span>
      </div>

      {/* 核心搜索区 */}
      <div class="flex-1 flex flex-col items-center justify-center -mt-16 px-4">
        <div class="flex items-center gap-2 mb-6">
          <svg class="w-12 h-12" viewBox="0 0 64 64">
            <rect width="64" height="64" rx="14" fill="#2932e1" />
            <circle cx="21" cy="18" r="5.5" fill="#fff" />
            <circle cx="33" cy="14" r="5" fill="#fff" />
            <circle cx="44" cy="19" r="5" fill="#fff" />
            <circle cx="51" cy="29" r="4.5" fill="#fff" />
            <path d="M19 39c0-8 6-15 15-15s15 7 15 15c0 6-6 11-15 11s-15-5-15-11z" fill="#fff" />
            <path d="M29 38c0-2 2-3.5 4.5-3.5s4.5 1.5 4.5 3.5c0 2.5-2 4-4.5 4S29 40.5 29 38z" fill="#2932e1" />
          </svg>
          <span class="text-4xl font-extrabold tracking-tight" style={{ color: '#2932e1' }}>
            Baidu <span class="text-3xl font-bold" style={{ color: '#e10602' }}>百度</span>
          </span>
        </div>

        <form onSubmit={handleSearch} class="w-full max-w-2xl flex items-center shadow-lg rounded-full border-2 border-blue-600 overflow-hidden bg-white hover:shadow-xl transition-shadow">
          <input
            type="text"
            class="flex-1 px-5 py-3 text-base text-slate-800 outline-none"
            placeholder="百度一下，你就知道"
            value={keyword()}
            onInput={(e) => setKeyword(e.currentTarget.value)}
          />
          <button
            type="submit"
            class="px-7 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-base transition-colors cursor-pointer"
          >
            百度一下
          </button>
        </form>

        {/* 百度热搜卡片 */}
        <div class="w-full max-w-2xl mt-8 bg-[#fbfbfb] rounded-2xl p-4 border border-slate-100">
          <div class="flex items-center justify-between mb-3 text-xs font-bold text-slate-700 border-b border-slate-100 pb-2">
            <span class="flex items-center gap-1.5">
              <span class="w-2 h-2 rounded-full bg-rose-500" />
              百度热搜榜
            </span>
            <span class="text-slate-400 font-normal">换一换</span>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            <For keyed={false} each={HOT_SEARCH_ITEMS}>
              {(item, index) => (
                <div
                  class="flex items-center gap-2 text-slate-600 hover:text-blue-600 cursor-pointer truncate py-1"
                  onClick={() => {
                    setKeyword(item())
                    handleSearch()
                  }}
                >
                  <span class={`font-mono font-bold text-[11px] w-4 ${index < 3 ? 'text-rose-500' : 'text-slate-400'}`}>
                    {index + 1}
                  </span>
                  <span class="truncate">{item()}</span>
                </div>
              )}
            </For>
          </div>
        </div>
      </div>

      {/* 底部版权 */}
      <div class="h-14 flex items-center justify-center gap-4 text-xs text-slate-400 border-t border-slate-100">
        <span>关于百度</span>
        <span>About Baidu</span>
        <span>使用百度前必读</span>
        <span>帮助中心</span>
        <span>©2026 Baidu 京ICP证030173号</span>
      </div>
    </div>
  )
}
