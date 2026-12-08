/** 一键火力全开的全局开关（跨组件共享，localStorage 持久化 + `xm-firepower-change` 事件同步） */
import { createSignal } from '../../utils/solidCompat';

const initialGlobalFirepower = () => {
  if (typeof window === 'undefined') return false;
  try {
    return localStorage.getItem('xm_music_firepower_active') === 'true';
  } catch {
    return false;
  }
};

const [isGlobalFirepower, setIsGlobalFirepower] = createSignal<boolean>(initialGlobalFirepower());
if (typeof window !== 'undefined') {
  window.addEventListener('xm-firepower-change', (e: any) => {
    setIsGlobalFirepower(Boolean(e?.detail?.active));
  });
}

export { isGlobalFirepower };
