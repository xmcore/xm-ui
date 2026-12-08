import { Checkbox } from '../Checkbox';
export function TableSelectAllCheckbox(props: {
  checked: () => boolean
  onInput: () => void
}) {
  return (
    <Checkbox
      class="inline-flex justify-center"
      checked={props.checked()}
      onChange={props.onInput}
    />
  )
}
