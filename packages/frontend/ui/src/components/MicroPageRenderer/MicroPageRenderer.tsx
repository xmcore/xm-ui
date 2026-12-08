/**
 * MicroPageRenderer.tsx — 轻量移动端活码微页面自适应渲染器
 * 遵循 300 行死锁红线与全生态零件规范。
 */
import {
  Component,
  onSettled,
  onCleanup,
  createSignal,
  For,
  Show,
} from 'solid-js'
// 包内组件必须使用相对路径，import '@xmcore/ui' 会形成循环依赖并阻断 npm 发布
import { Button } from '../Button'
import { Tag } from '../Tag'
import { toast } from '../Toast'
import type { MicroPageRendererProps } from './types'
import { writeSystemClipboardText } from '@xmcore/utils'

export const MicroPageRenderer: Component<MicroPageRendererProps> = (props) => {
  const [countdown, setCountdown] = createSignal(3)

  // URL 重定向自动倒计时
  onSettled(() => {
    if (props.payload.type === 'url_redirect' && props.payload.url) {
      const timer = setInterval(() => {
        setCountdown((c) => {
          if (c <= 1) {
            clearInterval(timer)
            window.location.href = props.payload.url!
            return 0
          }
          return c - 1
        })
      }, 1000)
      return () => clearInterval(timer)
    }
  })

  const copyText = (text: string, msg: string) => {
    writeSystemClipboardText(text)
    toast.success(msg)
  }

  return (
    <div class={`w-full max-w-md mx-auto min-h-screen bg-[#f9fafb] flex flex-col justify-between text-[#111827] select-none ${props.class || ''}`}>
      {/* 顶部通栏品牌头 */}
      <div class="p-6 bg-[#ffffff] border-b border-[#e5e7eb] shadow-xs flex flex-col gap-2">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-2">
            <span class="w-2.5 h-2.5 rounded-full bg-[#10b981] animate-pulse" />
            <span class="text-xs font-bold text-[#059669]">立享魔码 · 动态活码</span>
          </div>
          <Tag type="brand" size="sm">在线验证有效</Tag>
        </div>
        <h1 class="text-lg font-bold text-[#111827] mt-1">{props.title}</h1>
        <Show when={props.description}>
          <p class="text-xs text-[#6b7280] leading-relaxed">{props.description}</p>
        </Show>
      </div>

      {/* 中间核心内容自适应容器 */}
      <div class="flex-1 p-5 flex flex-col gap-4">
        {/* 1. 网址重定向活码 */}
        <Show when={props.payload.type === 'url_redirect'}>
          <div class="p-6 bg-[#ffffff] border border-[#e5e7eb] rounded-2xl shadow-xs text-center flex flex-col items-center gap-3">
            <div class="w-12 h-12 rounded-full bg-[#ecfdf5] text-[#059669] flex items-center justify-center text-2xl">
              <span class="i-carbon-launch" />
            </div>
            <span class="text-sm font-bold text-[#111827]">即将自动前往目标网页</span>
            <span class="text-xs text-[#059669] font-medium">{countdown()} 秒后自动跳转...</span>
            <Button
              size="sm"
              variant="primary"
              onClick={() => (window.location.href = props.payload.url || '#')}
              class="w-full mt-2"
            >
              立即前往
            </Button>
          </div>
        </Show>

        {/* 2. 富文本操作手册与长文 */}
        <Show when={props.payload.type === 'article'}>
          <div class="p-5 bg-[#ffffff] border border-[#e5e7eb] rounded-2xl shadow-xs flex flex-col gap-3">
            <div class="text-xs leading-relaxed text-[#374151] whitespace-pre-wrap">
              {props.payload.content || '暂无详细说明内容'}
            </div>
          </div>
        </Show>

        {/* 3. 多图图集画册 */}
        <Show when={props.payload.type === 'gallery'}>
          <div class="flex flex-col gap-3">
            <For keyed={false} each={props.payload.images || []}>
              {(img) => (
                <div class="bg-[#ffffff] border border-[#e5e7eb] rounded-2xl overflow-hidden shadow-xs">
                  <img src={img()} alt="画册图" class="w-full h-auto object-cover" />
                </div>
              )}
            </For>
          </div>
        </Show>

        {/* 4. 网盘与超大附件智能卡片 */}
        <Show when={props.payload.type === 'netdisk' || props.payload.type === 'file'}>
          <div class="p-5 bg-[#ffffff] border border-[#e5e7eb] rounded-2xl shadow-xs flex flex-col gap-4">
            <div class="flex items-center gap-3">
              <div class="w-11 h-11 rounded-xl bg-[#ecfdf5] text-[#059669] flex items-center justify-center text-xl shrink-0">
                <span class="i-carbon-cloud-download" />
              </div>
              <div class="flex-1 min-w-0">
                <span class="text-sm font-bold text-[#111827] truncate block">
                  {props.payload.fileName || '云端共享大文件'}
                </span>
                <span class="text-xs text-[#9ca3af]">{props.payload.fileSize || '高速节点'}</span>
              </div>
            </div>

            <Show when={props.payload.panCode}>
              <div class="p-3 bg-[#f9fafb] border border-[#e5e7eb] rounded-xl flex items-center justify-between">
                <span class="text-xs text-[#4b5563]">提取码: <strong class="text-[#111827] font-mono text-sm">{props.payload.panCode}</strong></span>
                <Button size="sm" variant="secondary" onClick={() => copyText(props.payload.panCode!, '已复制提取码')}>
                  复制提取码
                </Button>
              </div>
            </Show>

            <Button
              size="sm"
              variant="primary"
              onClick={() => {
                const target = props.payload.panUrl || props.payload.url
                if (target) window.open(target, '_blank')
              }}
              class="w-full"
            >
              <span class="i-carbon-download mr-1" />
              前往网盘下载 / 转存
            </Button>
          </div>
        </Show>

        {/* 5. 电子名片 (vCard) */}
        <Show when={props.payload.type === 'vcard'}>
          <div class="p-5 bg-[#ffffff] border border-[#e5e7eb] rounded-2xl shadow-xs flex flex-col gap-3">
            <div class="flex items-center gap-3 pb-3 border-b border-[#f3f4f6]">
              <div class="w-12 h-12 rounded-full bg-[#10b981] text-white flex items-center justify-center font-bold text-lg">
                {(props.payload.name || '名')[0]}
              </div>
              <div>
                <span class="text-base font-bold text-[#111827] block">{props.payload.name}</span>
                <span class="text-xs text-[#6b7280]">{props.payload.title} · {props.payload.company}</span>
              </div>
            </div>
            <Show when={props.payload.phone}>
              <div class="flex items-center justify-between py-1">
                <span class="text-xs text-[#6b7280]">手机号码: {props.payload.phone}</span>
                <Button size="sm" variant="secondary" onClick={() => copyText(props.payload.phone!, '已复制手机号')}>拨打/复制</Button>
              </div>
            </Show>
          </div>
        </Show>

        {/* 6. WiFi 连接码 */}
        <Show when={props.payload.type === 'wifi'}>
          <div class="p-5 bg-[#ffffff] border border-[#e5e7eb] rounded-2xl shadow-xs flex flex-col gap-3 text-center items-center">
            <div class="w-12 h-12 rounded-full bg-[#ecfdf5] text-[#059669] flex items-center justify-center text-2xl">
              <span class="i-carbon-wifi" />
            </div>
            <span class="text-sm font-bold text-[#111827]">WiFi 账号: {props.payload.ssid || '未指定'}</span>
            <div class="p-3 bg-[#f9fafb] border border-[#e5e7eb] rounded-xl w-full flex items-center justify-between">
              <span class="text-xs text-[#4b5563]">密码: <strong class="text-[#111827] font-mono">{props.payload.password || '无密码'}</strong></span>
              <Button size="sm" variant="secondary" onClick={() => copyText(props.payload.password || '', '已复制密码')}>复制密码</Button>
            </div>
          </div>
        </Show>
      </div>

      {/* 底部全网引流推广横幅 (裂变增长飞轮) */}
      <footer class="p-4 bg-[#ffffff] border-t border-[#e5e7eb] flex items-center justify-between text-xs text-[#6b7280]">
        <div class="flex items-center gap-1.5">
          <span class="i-carbon-qr-code text-[#10b981]" />
          <span>立享魔码 · 终身永不断码</span>
        </div>
        <a href="https://xmcore.top/xm-qr/" class="text-[#059669] font-bold hover:underline">
          我也制作一个活码 →
        </a>
      </footer>
    </div>
  )
}
export default MicroPageRenderer
