import { omit } from '../utils/solidCompat';
import { Input, InputProps } from './Input';
export interface ColorPickerProps extends Omit<InputProps, 'value' | 'onInput' | 'onChange' | 'suffix'> {
  value?: string
  onChange?: (val: string) => void
}

export function ColorPicker(props: ColorPickerProps) {
  const others = omit(props, 'value', 'onChange', 'class', 'disabled', 'size')
  
  const handleInputChange = (e: Event) => {
    const val = (e.currentTarget as HTMLInputElement).value
    if (props.onChange) {
      props.onChange(val)
    }
  }

  return (
    <Input
      value={props.value || '#000000'}
      onInput={handleInputChange}
      size={props.size}
      disabled={props.disabled}
      class={props.class}
      {...others}
      suffix={
        <div class="relative w-5 h-5 rounded overflow-hidden shadow-sm border border-[rgba(0,0,0,0.1)] cursor-pointer flex-shrink-0 group">
          <input 
            type="color" 
            value={props.value || '#000000'} 
            onInput={(e) => props.onChange?.((e.currentTarget as HTMLInputElement).value)}
            onChange={(e) => props.onChange?.((e.currentTarget as HTMLInputElement).value)}
            disabled={props.disabled}
            class="absolute inset-0 w-[200%] h-[200%] -top-2 -left-2 opacity-0 cursor-pointer disabled:cursor-not-allowed"
          />
          <div 
            class="w-full h-full pointer-events-none group-hover:opacity-90 transition-opacity" 
            style={{ "background-color": props.value || '#000000' }} 
          />
        </div>
      }
    />
  )
}
