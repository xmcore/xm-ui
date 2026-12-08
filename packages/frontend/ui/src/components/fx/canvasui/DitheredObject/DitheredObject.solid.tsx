/** @jsxImportSource solid-js */

import { createTrackedEffect, onCleanup, onSettled } from "solid-js";
import type { JSX } from '@solidjs/web';
import { omit } from "../../../../utils/solidCompat";

import {
  createDitheredObject,
  type DitheredObjectInstance,
  type DitheredObjectOptions,
} from "./DitheredObjectVanilla";

export interface DitheredObjectProps extends DitheredObjectOptions {
  class?: string;
  style?: JSX.CSSProperties;
}

export function DitheredObject(props: DitheredObjectProps) {
  const options = omit(props, 'class', 'style');
  let canvasEl!: HTMLCanvasElement;
  let instance: DitheredObjectInstance | null = null;

  onSettled(() => {
    instance = createDitheredObject({ canvas: canvasEl }, { ...options });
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

export type { DitheredObjectInstance, DitheredObjectOptions };

export default DitheredObject;
