import type { ChoiceSelectGridProps } from './types';
import { CHOICE_GRID_PRESETS } from './choiceSelectStyles';

export function ChoiceSelectGrid(props: ChoiceSelectGridProps) {
  const presetClass = () =>
    props.preset ? CHOICE_GRID_PRESETS[props.preset] || '' : '';
  return <div class={`${presetClass()} ${props.class || ''}`.trim()}>{props.children}</div>;
}