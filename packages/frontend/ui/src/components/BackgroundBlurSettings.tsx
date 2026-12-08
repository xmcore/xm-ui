import { createSignal, Show, JSX } from '../utils/solidCompat';
import { Dialog } from './Dialog';
import { Button } from './Button';
import { Popover } from './Popover';
import { Checkbox } from './Checkbox';
import { RangeSlider } from './RangeSlider';
import { CurveButton } from './CurveButton';
export interface BackgroundBlurSettingsProps {
  enableBackgroundBlur: boolean
  onEnableBlurChange: (checked: boolean) => void
  backgroundBlurRadius: number
  onBlurRadiusChange: (radius: number) => void
  isMobile?: boolean
  children: JSX.Element
  /** 自适应封面提取出的色调渐变色组 */
  colors?: string[]
}

export function BackgroundBlurSettings(props: BackgroundBlurSettingsProps) {
  const [internalOpen, setInternalOpen] = createSignal(false)

  const isMobile = () => props.isMobile ?? (window.innerWidth < 768)

  const renderContent = (isPop?: boolean) => {
    if (isPop) {
      return (
        <div 
          class="action-list" 
          style={{ width: '240px', height: '150px', padding: '10px 0', overflow: 'visible' }}
        >
          {/* 第一行：模糊背景开关 */}
          <CurveButton
            align="left"
            delay={0}
            active={props.enableBackgroundBlur}
            colors={props.colors}
            btnWidth={200}
            onClick={() => props.onEnableBlurChange(!props.enableBackgroundBlur)}
          >
            <div class="flex items-center gap-2 pointer-events-none text-xs">
              <span class={`i-carbon-${props.enableBackgroundBlur ? 'checkbox-checked-filled text-[var(--brand-primary)]' : 'checkbox'} text-base`} />
              <span>模糊背景</span>
            </div>
          </CurveButton>

          {/* 第二行：模糊度滑块 */}
          <CurveButton
            align="right"
            delay={-1.5}
            active={props.enableBackgroundBlur}
            colors={props.colors}
            btnWidth={200}
            class={!props.enableBackgroundBlur ? 'opacity-40 pointer-events-none' : ''}
            style={{ 'margin-top': '4px' }}
          >
            <div class="flex items-center gap-1.5 pointer-events-auto py-1 text-white" onClick={(e) => e.stopPropagation()}>
              <span class="shrink-0 text-[11px]">模糊度</span>
              <input
                type="range"
                min="0"
                max="100"
                step="1"
                disabled={!props.enableBackgroundBlur}
                value={props.backgroundBlurRadius}
                onInput={(e) => props.onBlurRadiusChange(parseInt(e.currentTarget.value, 10))}
                class="w-16 h-1 rounded-lg cursor-pointer accent-[var(--brand-primary)]"
                style={{
                  width: '64px',
                  height: '4px',
                  'border-radius': '4px',
                  background: `linear-gradient(to right, var(--brand-primary) 0%, var(--brand-primary) ${props.backgroundBlurRadius}%, rgba(255,255,255,0.2) ${props.backgroundBlurRadius}%, rgba(255,255,255,0.2) 100%)`,
                  '-webkit-appearance': 'none',
                  outline: 'none',
                }}
              />
              <span class="shrink-0 text-[10px] w-8 text-right opacity-80">{props.backgroundBlurRadius}px</span>
            </div>
          </CurveButton>
        </div>
      )
    }

    // 移动端：保持普通的直角 Checkbox 和 Slider 列表，保障在窄屏和手势下的高易用性
    return (
      <div 
        class="flex flex-col gap-3 p-1 text-xs text-white w-full"
        style={{ 
          '--text-primary': 'white', 
          '--checkbox-checked-bg': 'var(--brand-primary)', 
          '--checkbox-checked-border': 'var(--brand-primary)', 
          '--brand': 'var(--brand-primary)' 
        }}
      >
        <div class="flex items-center justify-between gap-4">
          <Checkbox
            checked={props.enableBackgroundBlur}
            onChange={props.onEnableBlurChange}
            label="模糊背景"
          />
        </div>
        <div class="flex flex-col gap-1 mt-1">
          <RangeSlider
            label="模糊度"
            min={0}
            max={100}
            step={1}
            disabled={!props.enableBackgroundBlur}
            value={props.backgroundBlurRadius}
            onChange={props.onBlurRadiusChange}
            valueFormat={(val) => `${val}px`}
          />
        </div>
      </div>
    )
  }

  return (
    <Show
      when={isMobile()}
      fallback={
        <Popover
          trigger="click"
          placement="top"
          showArrow={false}
          plain={true}
          open={internalOpen()}
          onOpenChange={setInternalOpen}
          noPadding={true}
          content={renderContent(true)}
        >
          {props.children}
        </Popover>
      }
    >
      <div 
        onClick={() => setInternalOpen(true)}
        class="inline-flex cursor-pointer"
      >
        {props.children}
      </div>

      <Dialog
        open={internalOpen()}
        title="背景模糊设置"
        onClose={() => setInternalOpen(false)}
        width="300px"
        footer={
          <div class="w-full" style={{ width: '100%' }}>
            <Button 
              variant="primary" 
              size="sm"
              class="w-full rounded-full text-xs font-semibold animate-all duration-300"
              style={{
                'background': 'color-mix(in srgb, var(--brand) 20%, transparent)',
                'border': '1px solid color-mix(in srgb, var(--brand) 35%, transparent)',
                'color': 'var(--brand)',
                'height': '36px',
                'display': 'flex',
                'align-items': 'center',
                'justify-content': 'center',
                'box-shadow': '0 4px 12px color-mix(in srgb, var(--brand) 15%, transparent)'
              }}
              onClick={() => setInternalOpen(false)}
            >
              确定
            </Button>
          </div>
        }
      >
        <div class="py-2">
          {renderContent(false)}
        </div>
      </Dialog>
    </Show>
  )
}
