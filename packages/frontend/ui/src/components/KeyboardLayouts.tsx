import { Component, For } from '../utils/solidCompat';
import { BackspaceIcon } from './KeyboardIcons';

export const QWERTY_NORMAL_ROWS = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
  ['SHIFT', 'z', 'x', 'c', 'v', 'b', 'n', 'm', 'BACKSPACE'],
  ['SWITCH_SYMBOL', 'SPACE', 'ENTER'],
];

export const QWERTY_SYMBOL_ROWS = [
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
  ['-', '/', ':', ';', '(', ')', '$', '&', '@', '"'],
  ['SWITCH_MORE', '.', ',', '?', '!', "'", 'BACKSPACE'],
  ['SWITCH_ABC', 'SPACE', 'ENTER'],
];

export const QWERTY_MORE_ROWS = [
  ['[', ']', '{', '}', '#', '%', '^', '*', '+', '='],
  ['_', '\\', '|', '~', '<', '>', '€', '£', '¥', '•'],
  ['SWITCH_SYMBOL', '.', ',', '?', '!', "'", 'BACKSPACE'],
  ['SWITCH_ABC', 'SPACE', 'ENTER'],
];
export interface KeyboardLayoutsProps {
  handleKeyClick: (key: string, e?: MouseEvent) => void;
  getKeyClass: (key: string) => string;
  getKeyStyle: (key: string) => any;
  enterText: string;
}
type LayoutProps = KeyboardLayoutsProps;

export const NumberLayout: Component<LayoutProps> = (props) => {
  const keys = [
    ['1', '2', '3'],
    ['4', '5', '6'],
    ['7', '8', '9'],
    ['.', '0', 'BACKSPACE']
  ];

  return (
    <div class="flex gap-2">
      <div class="flex-1 flex flex-col gap-2">
        <For keyed={false} each={keys}>
          {(row) => (
            <div class="flex gap-2">
              <For keyed={false} each={row()}>
                {(key) => (
                  <button
                    type="button"
                    onClick={(e) => props.handleKeyClick(key(), e)}
                    class={`flex-1 ${props.getKeyClass(key())}`}
                    style={props.getKeyStyle(key())}
                  >
                    {key() === 'BACKSPACE' ? <BackspaceIcon /> : key()}
                  </button>
                )}
              </For>
            </div>
          )}
        </For>
      </div>
      <div class="w-24 flex flex-col gap-2">
        <button
          type="button"
          onClick={(e) => props.handleKeyClick('CLEAR', e)}
          class={`h-[104px] ${props.getKeyClass('CLEAR')}`}
        >
          清除
        </button>
        <button
          type="button"
          onClick={(e) => props.handleKeyClick('ENTER', e)}
          class={`flex-1 ${props.getKeyClass('ENTER')}`}
          style={props.getKeyStyle('ENTER')}
        >
          {props.enterText}
        </button>
      </div>
    </div>
  );
};

export const FinancialLayout: Component<LayoutProps> = (props) => {
  return (
    <div class="grid grid-cols-4 gap-2">
      {/* Row 1 */}
      <button type="button" onClick={(e) => props.handleKeyClick('1', e)} class={props.getKeyClass('1')}>1</button>
      <button type="button" onClick={(e) => props.handleKeyClick('2', e)} class={props.getKeyClass('2')}>2</button>
      <button type="button" onClick={(e) => props.handleKeyClick('3', e)} class={props.getKeyClass('3')}>3</button>
      <button type="button" onClick={(e) => props.handleKeyClick('BACKSPACE', e)} class={props.getKeyClass('BACKSPACE')}>
        <BackspaceIcon />
      </button>

      {/* Row 2 */}
      <button type="button" onClick={(e) => props.handleKeyClick('4', e)} class={props.getKeyClass('4')}>4</button>
      <button type="button" onClick={(e) => props.handleKeyClick('5', e)} class={props.getKeyClass('5')}>5</button>
      <button type="button" onClick={(e) => props.handleKeyClick('6', e)} class={props.getKeyClass('6')}>6</button>
      <button type="button" onClick={(e) => props.handleKeyClick('CLEAR', e)} class={props.getKeyClass('CLEAR')}>清除</button>

      {/* Row 3 & 4 */}
      <button type="button" onClick={(e) => props.handleKeyClick('7', e)} class={props.getKeyClass('7')}>7</button>
      <button type="button" onClick={(e) => props.handleKeyClick('8', e)} class={props.getKeyClass('8')}>8</button>
      <button type="button" onClick={(e) => props.handleKeyClick('9', e)} class={props.getKeyClass('9')}>9</button>
      
      {/* Enter Key (Spanning 2 rows vertically) */}
      <button
        type="button"
        onClick={(e) => props.handleKeyClick('ENTER', e)}
        class={`row-span-2 h-full ${props.getKeyClass('ENTER')}`}
        style={props.getKeyStyle('ENTER')}
      >
        {props.enterText}
      </button>

      <button type="button" onClick={(e) => props.handleKeyClick('0', e)} class={props.getKeyClass('0')}>0</button>
      <button type="button" onClick={(e) => props.handleKeyClick('00', e)} class={props.getKeyClass('00')}>00</button>
      <button type="button" onClick={(e) => props.handleKeyClick('.', e)} class={props.getKeyClass('.')}>.</button>
    </div>
  );
};

interface CustomLayoutProps {
  rows: string[][];
  isKeyDisabled?: (key: string) => boolean;
  handleKeyClick: (key: string, e?: MouseEvent) => void;
  getKeyClass: (key: string, disabled?: boolean) => string;
  getKeyStyle: (key: string) => any;
  enterText: string;
  showClear?: boolean;
  compact?: boolean;
}

export const CustomKeyboardLayout: Component<CustomLayoutProps> = (props) => {
  return (
    <div class={props.compact ? 'flex flex-col gap-1.5' : 'flex flex-col gap-2'}>
      <For keyed={false} each={props.rows}>
        {(row) => (
          <div class="flex gap-1 w-full justify-center">
            <For keyed={false} each={row()}>
              {(key) => {
                const disabled = () => Boolean(props.isKeyDisabled?.(key()));
                return (
                  <button
                    type="button"
                    disabled={disabled()}
                    onClick={(e) => !disabled() && props.handleKeyClick(key(), e)}
                    class={`flex-1 ${props.getKeyClass(key(), disabled())}`}
                    style={props.getKeyStyle(key())}
                  >
                    {key()}
                  </button>
                );
              }}
            </For>
          </div>
        )}
      </For>
      <div class="flex gap-1.5 mt-1">
        {props.showClear !== false && (
          <button
            type="button"
            onClick={(e) => props.handleKeyClick('CLEAR', e)}
            class={`px-3 ${props.getKeyClass('CLEAR')}`}
          >
            重置
          </button>
        )}
        <button
          type="button"
          onClick={(e) => props.handleKeyClick('BACKSPACE', e)}
          class={`flex-1 gap-1 ${props.getKeyClass('BACKSPACE')}`}
        >
          <BackspaceIcon />
          <span>退格</span>
        </button>
        <button
          type="button"
          onClick={(e) => props.handleKeyClick('ENTER', e)}
          class={`px-4 ${props.getKeyClass('ENTER')}`}
          style={props.getKeyStyle('ENTER')}
        >
          {props.enterText}
        </button>
      </div>
    </div>
  );
};
