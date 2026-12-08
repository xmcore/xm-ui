/** 播放器全屏：仅容器内 video+controls，不吞文件预览底栏（拆出以满足 300 行限额） */

export function createVideoFullscreenHandlers(
  getContainer: () => HTMLDivElement | undefined,
  onFullscreenChange: (active: boolean) => void,
  resetHideTimer: () => void,
) {
  const toggleFullscreen = () => {
    const target = getContainer() || document.documentElement;
    if (!document.fullscreenElement) target.requestFullscreen?.().catch(() => {});
    else document.exitFullscreen?.().catch(() => {});
  };

  const onFsChange = () => {
    onFullscreenChange(!!document.fullscreenElement);
    resetHideTimer();
  };

  const bind = () => {
    if (typeof document === 'undefined') return () => {};
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  };

  return { toggleFullscreen, bind };
}