/**
 * @xmcore/ui 微信 16 键高精度悬浮截屏工具栏
 * 严格死锁单文件 ≤ 300 行红线 (铁律 35)
 */
import { For } from 'solid-js'
import { ScreenCaptureToolType } from './types'
import { CaptureSubToolbar } from './CaptureSubToolbar'
import { IconButton } from '../IconButton'
import { Popover } from '../Popover'

export interface CaptureToolbarProps {
  activeTool: ScreenCaptureToolType
  color: string
  lineWidth: number
  fontSize: number
  canUndo: boolean
  pinLoading?: boolean
  onSelectTool: (tool: ScreenCaptureToolType) => void
  onColorChange: (color: string) => void
  onLineWidthChange: (width: number) => void
  onFontSizeChange: (size: number) => void
  onUndo: () => void
  onSave: () => void
  onPin: () => void
  onOcr: () => void
  onTranslate: () => void
  onShare: () => void
  selectedEmoji?: string
  onEmojiChange?: (emoji: string) => void
  onCancel: () => void
  onConfirm: () => void
}

interface ToolConfig {
  id: ScreenCaptureToolType
  title: string
  icon: string
}

export function CaptureToolbar(props: CaptureToolbarProps) {
  const tools: ToolConfig[] = [
    { id: 'rect', title: '矩形框', icon: 'i-carbon-square-outline' },
    { id: 'ellipse', title: '椭圆', icon: 'i-carbon-circle-dash' },
    { id: 'emoji', title: '表情贴图', icon: 'i-carbon-face-satisfied' },
    { id: 'arrow', title: '箭头', icon: 'i-carbon-arrow-up-right' },
    { id: 'brush', title: '画笔', icon: 'i-carbon-pen' },
    { id: 'mosaic', title: '马赛克', icon: 'i-ri-mosaic-line' },
    { id: 'text', title: '添加文字', icon: 'i-carbon-string-text' },
  ]

  const toggleTool = (tool: ScreenCaptureToolType) => {
    if (props.activeTool === tool) {
      props.onSelectTool('none')
    } else {
      props.onSelectTool(tool)
    }
  }

  const hasSubToolbar = () =>
    ['rect', 'ellipse', 'arrow', 'brush', 'text', 'emoji', 'mosaic'].includes(props.activeTool)

  return (
    <div class="flex flex-col gap-1.5 items-end select-none pointer-events-auto">
      {/* 主工具栏 + 标准带小三角 Popover 二级属性面板 */}
      <Popover
        trigger="click"
        placement="top"
        showArrow={true}
        noPadding={true}
        open={hasSubToolbar()}
        content={
          <CaptureSubToolbar
            tool={props.activeTool}
            color={props.color}
            lineWidth={props.lineWidth}
            fontSize={props.fontSize}
            selectedEmoji={props.selectedEmoji}
            onEmojiChange={props.onEmojiChange}
            onColorChange={props.onColorChange}
            onLineWidthChange={props.onLineWidthChange}
            onFontSizeChange={props.onFontSizeChange}
          />
        }
      >
        <div class="flex items-center gap-0.5 px-2 py-1.5 bg-white border border-[#e5e7eb] rounded-lg shadow-lg text-[#374151]">
        {/* 基础标注图形 */}
        <For each={tools} keyed={(item) => item.id}>
          {(rawItem) => {
            const item = typeof rawItem === 'function' ? (rawItem as any)() : rawItem
            return (
              <IconButton
                size="md"
                iconSize="w-5 h-5 text-xl"
                shape="square"
                icon={item.icon}
                title={item.title}
                active={props.activeTool === item.id}
                activeClass="bg-[var(--brand-10)] text-[var(--brand)] font-bold"
                onClick={() => toggleTool(item.id)}
              />
            )
          }}
        </For>

        <div class="w-[1px] h-6 bg-[#e5e7eb] mx-1.5" />

        {/* 智能功能 (翻译 / OCR / 长截图) */}
        <IconButton
          size="md" iconSize="w-5 h-5 text-xl"
          shape="square"
          icon="i-carbon-translate"
          title="翻译选区文本"
          onClick={props.onTranslate}
        />

        <IconButton
          size="md" iconSize="w-5 h-5 text-xl"
          shape="square"
          icon="i-ri-character-recognition-line"
          title="OCR 提取文字"
          onClick={props.onOcr}
        />

        <IconButton
          size="md" iconSize="w-5 h-5 text-xl"
          shape="square"
          icon="i-carbon-arrows-vertical"
          title="长截图 / 滚动截图"
          onClick={() => props.onSelectTool('scroll')}
        />

        <div class="w-[1px] h-6 bg-[#e5e7eb] mx-1.5" />

        {/* 撤销 */}
        <IconButton
          size="md" iconSize="w-5 h-5 text-xl"
          shape="square"
          icon="i-carbon-undo"
          title="撤销 (Ctrl+Z)"
          disabled={!props.canUndo}
          onClick={props.onUndo}
        />

        {/* 保存到文件 */}
        <IconButton
          size="md" iconSize="w-5 h-5 text-xl"
          shape="square"
          icon="i-carbon-download"
          title="保存到文件 (Ctrl+S)"
          onClick={props.onSave}
        />

        {/* 钉在屏幕上 Pin (支持旋转加载态) */}
        <IconButton
          size="md" iconSize="w-5 h-5 text-xl"
          shape="square"
          icon="i-carbon-pin"
          title="贴在屏幕上 (Pin)"
          loading={props.pinLoading}
          onClick={props.onPin}
        />

        {/* 分享 / 发送 */}
        <IconButton
          size="md" iconSize="w-5 h-5 text-xl"
          shape="square"
          icon="i-carbon-share"
          title="分享 / 发送"
          onClick={props.onShare}
        />

        <div class="w-[1px] h-6 bg-[#e5e7eb] mx-1.5" />

        {/* 取消 (红叉) */}
        <IconButton
          size="md" iconSize="w-5 h-5 text-xl"
          shape="square"
          icon="i-carbon-close"
          title="取消截屏 (Esc)"
          hoverStyle="danger"
          class="text-[#ef4444] font-bold"
          onClick={props.onCancel}
        />

        {/* 完成 (确认勾选) */}
        <IconButton
          size="md"
          shape="square"
          variant="solid"
          hoverStyle="primary"
          icon="i-carbon-checkmark"
          iconSize="w-5 h-5 text-xl font-bold"
          title="完成截屏并复制 (Enter / 双击)"
          class="!bg-[var(--brand)] !text-white hover:brightness-95 font-bold ml-0.5"
          onClick={props.onConfirm}
        />
      </div>
      </Popover>
    </div>
  )
}

// UnoCSS Safelist: i-carbon-square-outline i-carbon-circle-dash i-carbon-face-satisfied i-carbon-arrow-up-right i-carbon-pen i-carbon-grid i-carbon-string-text i-carbon-translate i-carbon-document i-carbon-arrows-vertical i-carbon-undo i-carbon-download i-carbon-pin i-carbon-share i-carbon-close i-carbon-checkmark
