/** @jsxImportSource solid-js */

import { createTrackedEffect, onCleanup, onSettled } from "solid-js";
import type { JSX } from '@solidjs/web';
import { omit } from "../../../../utils/solidCompat";

import {
  createLiquidObject,
  type LiquidObjectInstance,
  type LiquidObjectOptions,
} from "./LiquidObjectVanilla";

export interface LiquidObjectProps extends LiquidObjectOptions {
  class?: string;
  style?: JSX.CSSProperties;
}

export function LiquidObject(props: LiquidObjectProps) {
  const options = omit(props, 'class', 'style');
  let canvasEl!: HTMLCanvasElement;
  let instance: LiquidObjectInstance | null = null;

  onSettled(() => {
    instance = createLiquidObject({ canvas: canvasEl }, { ...options });
  });

  onCleanup(() => {
    instance?.destroy();
    instance = null;
  });

  createTrackedEffect(() => {
    instance?.setOptions({ ...options });
  });

  return (
    <div class={props.class} style={{ position: "relative", ...props.style }}>
      <canvas
        ref={canvasEl}
        style={{
          position: "absolute",
          inset: "0",
          width: "100%",
          height: "100%",
          display: "block",
          "touch-action": "none",
        }}
      />
    </div>
  );
}

export type { LiquidObjectInstance, LiquidObjectOptions };

export default LiquidObject;
