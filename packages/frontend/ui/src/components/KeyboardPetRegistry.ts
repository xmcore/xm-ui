import { createSignal, type JSXElement } from 'solid-js';

export interface KeyboardPetTargetPoint {
  strokeId: number;
  keyLabel: string;
  clientX?: number;
  clientY?: number;
}

export interface KeyboardPetProviderRenderProps {
  petId: string;
  strokeCount: number;
  lastKey: string;
  targetPoint?: KeyboardPetTargetPoint;
  allowSwitchPet: boolean;
  onPetChange: (petId: string) => void;
  compact?: boolean;
  headerLeading?: JSXElement;
  extraActions?: JSXElement;
  muteTouchSound?: boolean;
}

export type KeyboardPetProviderRenderer = (props: KeyboardPetProviderRenderProps) => JSXElement;

const PROVIDER_GLOBAL_KEY = '__XM_UI_KEYBOARD_PET_PROVIDER__';

const [providerRevision, setProviderRevision] = createSignal(0);

/**
 * 注册全局键盘打字宠物渲染提供者（由 @xm/pet-core 等上层包在初始化时注入，避免 @xmcore/ui 循环依赖）
 */
export function registerKeyboardPetProvider(renderer: KeyboardPetProviderRenderer): void {
  (globalThis as Record<string, unknown>)[PROVIDER_GLOBAL_KEY] = renderer;
  setProviderRevision((v) => v + 1);
}

/**
 * 获取当前已注册的键盘打字宠物渲染提供者（带响应式订阅）
 */
export function getKeyboardPetProvider(): KeyboardPetProviderRenderer | null {
  providerRevision();
  const fn = (globalThis as Record<string, unknown>)[PROVIDER_GLOBAL_KEY];
  return typeof fn === 'function' ? (fn as KeyboardPetProviderRenderer) : null;
}
