/** 全屏播放器键盘快捷键（拆出以满足 300 行限额） */

export interface VideoPlayerKeyboardOpts {
  togglePlay: () => void
  handleSeekRelative: (sec: number) => void
  setStoredVolume: (v: number) => void
  volume: () => number
  toggleStoredMute: () => void
  toggleFullscreen: () => void
  resetHideTimer: () => void
  getVideo: () => HTMLVideoElement | undefined
  getMuted: () => boolean
}

export function bindVideoPlayerKeyboard(opts: VideoPlayerKeyboardOpts) {
  const handleKeyDown = (e: KeyboardEvent) => {
    const tag = (e.target as HTMLElement)?.tagName
    if (tag === 'INPUT' || tag === 'TEXTAREA') return
    const videoRef = opts.getVideo()
    if (e.code === 'Space') {
      e.preventDefault()
      opts.togglePlay()
      opts.resetHideTimer()
    } else if (e.code === 'ArrowLeft') {
      e.preventDefault()
      opts.handleSeekRelative(-5)
    } else if (e.code === 'ArrowRight') {
      e.preventDefault()
      opts.handleSeekRelative(5)
    } else if (e.code === 'ArrowUp') {
      e.preventDefault()
      opts.setStoredVolume(opts.volume() + 0.1)
      if (videoRef) videoRef.volume = opts.volume()
      opts.resetHideTimer()
    } else if (e.code === 'KeyF' || e.code === 'Enter') {
      e.preventDefault()
      opts.toggleFullscreen()
    } else if (e.code === 'KeyM') {
      e.preventDefault()
      opts.toggleStoredMute()
      if (videoRef) videoRef.muted = opts.getMuted()
      opts.resetHideTimer()
    }
  }

  if (typeof document !== 'undefined') {
    window.addEventListener('keydown', handleKeyDown)
  }

  return () => {
    if (typeof window !== 'undefined') {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }
}
