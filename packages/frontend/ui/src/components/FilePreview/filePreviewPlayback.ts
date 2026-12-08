import { createSignal } from '../../utils/solidCompat';

/** 文件预览里正在播的那一个视频。桌面唱片再点时走这里，避免重新 open 导致从头播放。 */
type PreviewPlayback = { key: string; playing: boolean; toggle: () => void };

const [live, setLive] = createSignal<PreviewPlayback | null>(null);

export const filePreviewPlayback = {
  state: live,
  attach(key: string, toggle: () => void) {
    const cur = live();
    setLive({ key, toggle, playing: cur?.key === key ? cur.playing : false });
  },
  report(key: string, playing: boolean) {
    const cur = live();
    if (!cur || cur.key !== key || cur.playing === playing) return;
    setLive({ ...cur, playing });
  },
  detach(key: string) {
    if (live()?.key === key) setLive(null);
  },
  /** 这份预览已挂上播放器时切换播放/暂停，并返回 true。 */
  toggle(key: string) {
    const cur = live();
    if (!cur || cur.key !== key) return false;
    cur.toggle();
    return true;
  },
  playing(key: string) {
    const cur = live();
    return Boolean(cur && cur.key === key && cur.playing);
  },
  /** 正在播的那一个预览停掉。没有在播时不动，避免把下一条误开起来。 */
  stop() {
    const cur = live();
    if (cur?.playing) cur.toggle();
  },
};
