import { createSignal, Show, For, createMemo } from '../utils/solidCompat';
import { Card } from './Card';
import { Button } from './Button';
import { Input } from './Input';
import { toast } from './Toast';
import { writeSystemClipboardText } from '@xmcore/utils'
export interface GalleryFile {
  id: number
  name: string
  url: string
  size: string
  type: 'image' | 'video' | 'pdf' | 'doc'
  created: string
  refCount: number
}

export function XmProFileGallery() {
  const [activeFolder, setActiveFolder] = createSignal('all')
  const [searchQuery, setSearchQuery] = createSignal('')
  const [selectedFile, setSelectedFile] = createSignal<GalleryFile | null>(null)
  const [files, setFiles] = createSignal<GalleryFile[]>([
    { id: 1, name: 'dashboard_v7_banner.jpg', url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400', size: '1.2 MB', type: 'image', created: '2026-05-20', refCount: 3 },
    { id: 2, name: 'cluster_onboarding_guide.pdf', url: '#', size: '4.8 MB', type: 'pdf', created: '2026-05-22', refCount: 1 },
    { id: 3, name: 'payment_success_confetti.mp4', url: '#', size: '12.4 MB', type: 'video', created: '2026-05-24', refCount: 2 },
    { id: 4, name: 'api_payload_template.json', url: '#', size: '24 KB', type: 'doc', created: '2026-05-26', refCount: 0 }
  ])

  const folders = [
    { id: 'all', label: '全部资源', icon: 'i-carbon-archive' },
    { id: 'image', label: '图片库', icon: 'i-carbon-image' },
    { id: 'video', label: '音视频', icon: 'i-carbon-video' },
    { id: 'doc', label: '文档集', icon: 'i-carbon-document' }
  ]

  const filteredFiles = createMemo(() => {
    return files().filter((f) => {
      const matchFolder = activeFolder() === 'all' || f.type === activeFolder()
      const matchSearch = f.name.toLowerCase().includes(searchQuery().toLowerCase())
      return matchFolder && matchSearch
    })
  })

  const handleCopyUrl = (file: GalleryFile, e: MouseEvent) => {
    e.stopPropagation()
      writeSystemClipboardText(file.url)
      toast.success('CDN 资源链接已复制')
    
  }

  const handleUpload = () => {
    toast.success('上传通道已启动，正在压制并上传物理资源...')
    setTimeout(() => {
      const newFile: GalleryFile = {
        id: Date.now(),
        name: 'user_uploaded_asset_' + Math.random().toString(36).substring(7) + '.jpg',
        url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400',
        size: '820 KB',
        type: 'image',
        created: new Date().toISOString().split('T')[0],
        refCount: 0
      }
      setFiles([newFile, ...files()])
      toast.success('文件上传并完成 CDN 物理分发！')
    }, 1200)
  }

  return (
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start w-full text-left">
      {/* 左侧资源文件夹导航 */}
      <div class="lg:col-span-3 space-y-2">
        <For keyed={false} each={folders}>
          {(folder) => (
            <button
              onClick={() => {
                setActiveFolder(folder().id)
                setSelectedFile(null)
              }}
              class={`w-full p-3 rounded-xl border text-xs font-600 transition-all flex items-center justify-between cursor-pointer outline-none ${
                activeFolder() === folder().id
                  ? 'bg-[var(--brand-10)] border-[var(--brand)] text-[var(--brand)] font-bold'
                  : 'bg-[var(--bg-card)] border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-subtle)]'
              }`}
            >
              <div class="flex items-center gap-2.5">
                <span class={`${folder().icon} text-sm`} />
                <span>{folder().label}</span>
              </div>
              <span class="text-[10px] bg-[rgba(255,255,255,0.1)] px-2 py-0.5 rounded-full font-normal">
                {folder().id === 'all' ? files().length : files().filter((f) => f.type === folder().id).length}
              </span>
            </button>
          )}
        </For>
        <div class="pt-4">
          <Button variant="primary" class="w-full" onClick={handleUpload}>
            <span class="i-carbon-cloud-upload mr-1.5" /> 上传本地文件
          </Button>
        </div>
      </div>

      {/* 右侧资源网格与文件属性面板 */}
      <div class={`grid gap-6 ${selectedFile() ? 'lg:col-span-6' : 'lg:col-span-9'}`}>
        <Card variant="glass" class="p-5 space-y-4">
          {/* 筛选条 */}
          <div class="flex gap-3">
            <Input
              placeholder="请输入文件名以查找过滤..."
              value={searchQuery()}
              onInput={(e) => setSearchQuery(e.currentTarget.value)}
              size="sm"
              class="flex-1"
            />
          </div>

          {/* 网格列表 */}
          <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            <For keyed={false} each={filteredFiles()}>
              {(file) => (
                <div
                  onClick={() => setSelectedFile(file())}
                  class={`p-3 rounded-2xl border bg-[rgba(255,255,255,0.05)] cursor-pointer transition-all flex flex-col justify-between h-40 group hover:border-[var(--border-subtle)] ${
                    selectedFile()?.id === file().id ? 'border-[var(--brand)]' : 'border-[var(--border)]'
                  }`}
                >
                  <div class="relative w-full h-24 rounded-lg overflow-hidden bg-[rgba(0,0,0,0.1)] flex items-center justify-center border border-[rgba(255,255,255,0.05)]">
                    <Show
                      when={file().type === 'image'}
                      fallback={
                        <span
                          class={`text-3xl ${
                            file().type === 'video'
                              ? 'i-carbon-video text-teal-400'
                              : file().type === 'pdf'
                              ? 'i-carbon-document-pdf text-rose-400'
                              : 'i-carbon-document text-blue-400'
                          }`}
                        />
                      }
                    >
                      <img src={file().url} class="w-full h-full object-cover" />
                    </Show>
                    <div class="absolute inset-0 bg-[rgba(0,0,0,0.4)] opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <button
                        onClick={(e) => handleCopyUrl(file(), e)}
                        class="p-2 rounded-full bg-[rgba(255,255,255,0.1)] hover:bg-[rgba(255,255,255,0.2)] text-white transition-all text-xs"
                        title="复制 CDN 链接"
                      >
                        <span class="i-carbon-copy" />
                      </button>
                    </div>
                  </div>
                  <div class="text-[10px] mt-2 flex flex-col min-w-0">
                    <span class="font-600 text-[var(--text-primary)] truncate">{file().name}</span>
                    <div class="flex justify-between text-[var(--text-muted)] mt-0.5">
                      <span>{file().size}</span>
                      <span>{file().created}</span>
                    </div>
                  </div>
                </div>
              )}
            </For>
            <Show when={filteredFiles().length === 0}>
              <div class="col-span-full py-12 text-center text-xs text-[var(--text-muted)]">
                当前筛选器下未查找到任何匹配的物理文件
              </div>
            </Show>
          </div>
        </Card>
      </div>

      {/* 侧边属性检查面板 (3/12) */}
      <Show when={selectedFile()}>
        <div class="lg:col-span-3">
          <Card variant="glass" class="p-5 space-y-4 animate-in fade-in slide-in-from-right duration-200">
            <div class="flex justify-between items-center border-b border-[var(--border)] pb-3">
              <span class="text-xs font-700 text-[var(--text-secondary)] uppercase tracking-wider">资源属性详情</span>
              <button onClick={() => setSelectedFile(null)} class="text-[var(--text-secondary)] hover:text-white">
                <span class="i-carbon-close text-base" />
              </button>
            </div>

            <div class="aspect-video rounded-lg overflow-hidden bg-[rgba(0,0,0,0.1)] flex items-center justify-center border border-[rgba(255,255,255,0.05)]">
              <Show
                when={selectedFile()!.type === 'image'}
                fallback={
                  <span
                    class={`text-3xl ${
                      selectedFile()!.type === 'video'
                        ? 'i-carbon-video text-teal-400'
                        : selectedFile()!.type === 'pdf'
                        ? 'i-carbon-document-pdf text-rose-400'
                        : 'i-carbon-document text-blue-400'
                    }`}
                  />
                }
              >
                <img src={selectedFile()!.url} class="w-full h-full object-cover" />
              </Show>
            </div>

            <div class="space-y-3 text-xs">
              <div class="flex justify-between border-b border-[rgba(255,255,255,0.05)] pb-2">
                <span class="text-[var(--text-secondary)]">文件名</span>
                <span class="font-600 text-[var(--text-primary)] truncate max-w-[120px]" title={selectedFile()!.name}>
                  {selectedFile()!.name}
                </span>
              </div>
              <div class="flex justify-between border-b border-[rgba(255,255,255,0.05)] pb-2">
                <span class="text-[var(--text-secondary)]">文件体积</span>
                <span class="font-600 text-[var(--text-primary)]">{selectedFile()!.size}</span>
              </div>
              <div class="flex justify-between border-b border-[rgba(255,255,255,0.05)] pb-2">
                <span class="text-[var(--text-secondary)]">文件类型</span>
                <span class="font-600 text-[var(--text-primary)] uppercase">{selectedFile()!.type}</span>
              </div>
              <div class="flex justify-between border-b border-[rgba(255,255,255,0.05)] pb-2">
                <span class="text-[var(--text-secondary)]">创建日期</span>
                <span class="font-600 text-[var(--text-primary)]">{selectedFile()!.created}</span>
              </div>
              <div class="flex justify-between items-center bg-[rgba(255,255,255,0.05)] p-2 rounded-lg">
                <div class="flex items-center gap-1.5">
                  <span class="i-carbon-flow-connection text-sm text-[var(--brand)]" />
                  <span class="text-[10px] text-[var(--text-secondary)]">引用实体分析</span>
                </div>
                <span class="font-700 text-xs text-[var(--brand)]">已被 {selectedFile()!.refCount} 处引用</span>
              </div>
            </div>

            <div class="pt-2 flex gap-2">
              <Button size="sm" class="flex-1" onClick={(e) => handleCopyUrl(selectedFile()!, e)}>
                复制 CDN
              </Button>
              <Button size="sm" variant="danger">
                物理删除
              </Button>
            </div>
          </Card>
        </div>
      </Show>
    </div>
  )
}
