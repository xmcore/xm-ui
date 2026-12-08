import { onCleanup, createSignal } from '../utils/solidCompat';
import { toast } from './Toast';
import { type FloatingActionItem } from './FloatingActionGroup';
export interface UiaProbeOptions {
  endpoint?: string
}

export const useUiaProbe = (options: UiaProbeOptions = {}) => {
  const [loading, setLoading] = createSignal(false)
  const [timeLeft, setTimeLeft] = createSignal(15)
  let timer: any = null

  onCleanup(() => {
    if (timer) clearInterval(timer)
  })

  const startProbe = async () => {
    if (loading()) return
    
    setLoading(true)
    setTimeLeft(15)
    
    timer = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          clearInterval(timer)
          return 0
        }
        return t - 1
      })
    }, 1000)

    toast.info('👉 服务已启动，请将鼠标移至微信窗口，并在目标位置长按 3 秒以上。')
    
    try {
      const endpoint = options.endpoint || '/api/public/uia-probe'
      const response = await fetch(endpoint, {
        method: 'GET',
        headers: {
          'X-API-Key': 'xm_bot_key' 
        }
      })
      
      if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status}`)
      }
      
      const res = await response.json()
      console.log("%c▼▼▼▼▼ UIA PROBE 探测结果 ▼▼▼▼▼", "color: #07c160; font-size: 14px; font-weight: bold;")
      console.log(res.data?.dump || res.dump || "无探测数据")
      console.log("%c▲▲▲▲▲ UIA PROBE 探测结束 ▲▲▲▲▲", "color: #07c160; font-size: 14px; font-weight: bold;")
      
      if ((res.data?.dump || res.dump || "").includes("超时")) {
        toast.warning('探测超时，未检测到满足 3 秒的长按。')
      } else {
        toast.success('🎉 探测成功！请按 F12 打开浏览器控制台查看树结构', 5000)
      }
    } catch (e: any) {
      toast.error(`探测请求失败: ${e.message}`)
    } finally {
      setLoading(false)
      clearInterval(timer)
      setTimeLeft(15)
    }
  }

  // 返回一个可以在需要时计算获取最新状态的方法
  return (): FloatingActionItem => ({
    id: 'uia-probe',
    icon: 'i-carbon-debug',
    onClick: startProbe,
    loading: loading(),
    loadingText: `${timeLeft()}s`,
    tooltip: '点击启动全局 UI 探针服务',
  })
}
