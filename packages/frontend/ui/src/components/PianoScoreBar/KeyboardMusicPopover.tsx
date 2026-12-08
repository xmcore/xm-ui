import { createSignal } from '../../utils/solidCompat';
import { ChoiceSelectCard } from '../ChoiceSelect/ChoiceSelectCard';
import { IconButton } from '../IconButton';
import { Popover } from '../Popover';

export type KeyboardMusicMode = 'off' | 'overlay' | 'piano' | 'square';

export interface KeyboardMusicPopoverProps {
  mode: KeyboardMusicMode;
  onChange: (mode: KeyboardMusicMode) => void;
}

const MODE_ITEMS: Array<{ mode: KeyboardMusicMode; title: string; desc: string }> = [
  { mode: 'off', title: '关闭音乐模式', desc: '仅普通键盘输入与宠物触键音效' },
  { mode: 'overlay', title: '原键盘模拟乐谱', desc: '保留当前键盘，按任意键同步演奏乐谱' },
  { mode: 'piano', title: '切换钢琴琴键', desc: '展开标准黑白钢琴键盘与引导乐谱' },
  { mode: 'square', title: '广场音乐伴打', desc: '选取 xm-echo 广场热歌播放并按键合奏' },
];

export function KeyboardMusicPopover(props: KeyboardMusicPopoverProps) {
  const [open, setOpen] = createSignal(false);

  return (
    <Popover
      open={open()}
      onOpenChange={setOpen}
      trigger="click"
      placement="bottom-end"
      showArrow
      content={
        <div class="w-64 flex flex-col gap-1.5">
          <div class="text-[11px] font-semibold text-gray-500 px-1 pb-0.5">选择键盘音乐模式</div>
          {MODE_ITEMS.map((item) => (
            <ChoiceSelectCard
              layout="row"
              selected={props.mode === item.mode}
              onClick={() => {
                props.onChange(item.mode);
                setOpen(false);
              }}
            >
              <div class="flex flex-col text-left min-w-0">
                <span class="text-xs font-semibold text-gray-800">{item.title}</span>
                <span class="text-[10px] text-gray-400 truncate">{item.desc}</span>
              </div>
            </ChoiceSelectCard>
          ))}
        </div>
      }
    >
      <IconButton
        size="sm"
        variant="outline"
        active={props.mode !== 'off'}
        icon="i-carbon-music"
        title="切换键盘音乐 / 钢琴模式"
      />
    </Popover>
  );
}
