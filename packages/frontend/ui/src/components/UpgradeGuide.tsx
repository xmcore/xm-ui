import { Component, JSX } from '../utils/solidCompat';
import { Button } from './Button';
export interface UpgradeGuideProps {
  title?: string
  subtitle?: string
  description?: string
  buttonText?: string
  onUpgrade?: () => void
  icon?: string
  class?: string
}

export const UpgradeGuide: Component<UpgradeGuideProps> = (props) => {
  return (
    <div class={`relative p-8 border-t border-[rgba(255,255,255,0.05)] bg-gradient-to-b from-transparent to-[rgba(30,58,138,0.1)] flex flex-col items-center justify-center text-center overflow-hidden group/cta ${props.class || ''}`}>
      {/* Background visual flair */}
      <div class="absolute -top-20 -right-20 w-48 h-48 bg-[rgba(59,130,246,0.1)] blur-[50px] rounded-full pointer-events-none" />
      <div class="absolute -bottom-20 -left-20 w-48 h-48 bg-[rgba(168,85,247,0.1)] blur-[50px] rounded-full pointer-events-none" />
      
      <div class="w-14 h-14 mb-4 rounded-[1.2rem] bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center shadow-[0_0_30px_rgba(245,158,11,0.3)] group-hover/cta:scale-110 group-hover/cta:rotate-3 transition-all duration-500 border border-[rgba(251,191,36,0.5)]">
        <span class={`${props.icon || 'i-carbon-badge'} text-3xl text-white drop-shadow-md`} />
      </div>
      
      <h4 class="text-lg font-black text-[rgba(255,255,255,0.95)] mb-2 tracking-wide">
        {props.title || '升级专业版套餐'}
      </h4>
      <p class="text-xs text-[rgba(255,255,255,0.5)] mb-6 max-w-sm leading-relaxed">
        {props.description || '解锁更多高级功能，享受无限搜索、深度画像及批量导出，大幅提升您的业务效率。'}
      </p>
      
      <Button 
        class="!bg-white !text-black hover:!bg-gray-200 !font-black !px-10 !py-3 !text-sm !rounded-full border border-[rgba(255,255,255,0.1)] hover:-translate-y-0.5 transition-all" 
        onClick={() => props.onUpgrade?.()}
      >
        {props.buttonText || '查看特权与报价'}
      </Button>
    </div>
  )
}
