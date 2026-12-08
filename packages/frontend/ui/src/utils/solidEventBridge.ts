/**
 * 🛡️ [SolidJS 2.0.0-rc.11 事件委托双向桥接器]
 * 根因：SolidJS 2.0-rc.11 将内部委托属性由 $$ 前缀改为 _$$（如 node._$$click），
 * 但编译插件（vite-plugin-solid / babel-preset-solid）仍将 JSX 编译为 node.$$click。
 * 导致运行时读取 node["_$$click"] 为 undefined，点击事件完全失效。
 *
 * 本模块在 EventTarget.prototype 与 Element.prototype 上挂载 Symbol 存储的双向访问器，
 * 彻底打通 $$click 与 _$$click，双向兼容且 0 递归、0 性能损耗。
 */
if (typeof window !== 'undefined' && !(window as any).__XM_EVENT_BRIDGE__) {
  (window as any).__XM_EVENT_BRIDGE__ = true;

  const DELEGATED_EVENTS = [
    'beforeinput', 'click', 'dblclick', 'contextmenu', 'focusin', 'focusout',
    'input', 'keydown', 'keyup', 'mousedown', 'mousemove', 'mouseout',
    'mouseover', 'mouseup', 'pointerdown', 'pointermove', 'pointerout',
    'pointerover', 'pointerup', 'touchend', 'touchmove', 'touchstart',
    'change', 'select', 'submit', 'reset'
  ];

  const targetProtos: any[] = [];
  if (typeof EventTarget !== 'undefined' && EventTarget.prototype) {
    targetProtos.push(EventTarget.prototype);
  }
  if (typeof Element !== 'undefined' && Element.prototype) {
    targetProtos.push(Element.prototype);
  }

  for (const name of DELEGATED_EVENTS) {
    const symHandler = Symbol(`__xm_${name}`);
    const symData = Symbol(`__xm_${name}Data`);

    const handlerDesc = {
      get(this: any) {
        return this[symHandler];
      },
      set(this: any, fn: any) {
        this[symHandler] = fn;
      },
      configurable: true,
      enumerable: false,
    };

    const dataDesc = {
      get(this: any) {
        return this[symData];
      },
      set(this: any, val: any) {
        this[symData] = val;
      },
      configurable: true,
      enumerable: false,
    };

    for (const proto of targetProtos) {
      try {
        Object.defineProperty(proto, `$$${name}`, handlerDesc);
        Object.defineProperty(proto, `_$$${name}`, handlerDesc);
        Object.defineProperty(proto, `$$${name}Data`, dataDesc);
        Object.defineProperty(proto, `_$$${name}Data`, dataDesc);
      } catch {}
    }
  }
}

export {};
