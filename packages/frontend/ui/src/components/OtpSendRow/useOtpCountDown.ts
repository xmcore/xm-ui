import { createSignal, onCleanup, onSettled } from '../../utils/solidCompat';
export function useOtpCountDown(onCountdownStartRegister?: (start: () => void) => void) {
  const [countdown, setCountdown] = createSignal(0)
  let timer: ReturnType<typeof setInterval> | undefined

  onCleanup(() => {
    if (timer) clearInterval(timer)
  })

  const startCountdown = () => {
    setCountdown(60)
    if (timer) clearInterval(timer)
    timer = setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) {
          if (timer) clearInterval(timer)
          return 0
        }
        return c - 1
      })
    }, 1000)
  }

  onSettled(() => {
    onCountdownStartRegister?.(startCountdown)
  })

  return { countdown, startCountdown }
}
