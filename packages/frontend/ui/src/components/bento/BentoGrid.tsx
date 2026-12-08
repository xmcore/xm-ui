import { JSX, merge } from '../../utils/solidCompat';
export interface BentoGridProps {
  class?: string
  children: JSX.Element
  cols?: number | string
}

export function BentoGrid(rawProps: BentoGridProps) {
  const props = merge({ cols: '1 md:grid-cols-2 lg:grid-cols-4' }, rawProps)
  
  return (
    <div 
      class={`grid gap-4 md:gap-6 auto-rows-[minmax(140px,auto)] ${props.cols.toString().includes('col') ? props.cols : `grid-cols-${props.cols}`} ${props.class || ''}`}
    >
      {props.children}
    </div>
  )
}
