/** @jsxImportSource solid-js */

import { createTrackedEffect, onCleanup, onSettled } from "solid-js";
import type { JSX } from '@solidjs/web';
import { omit } from "../../../../utils/solidCompat";

import {
  createAsciiObject,
  type AsciiObjectInstance,
  type AsciiObjectOptions,
} from "./AsciiObjectVanilla";

export interface AsciiObjectProps extends AsciiObjectOptions {
  class?: string;
  style?: JSX.CSSProperties;
}

export function AsciiObject(props: AsciiObjectProps) {
  const options = omit(props, 'class', 'style');
  let canvasEl!: HTMLCanvasElement;
  let instance: AsciiObjectInstance | null = null;

  onSettled(() => {
    instance = createAsciiObject({ canvas: canvasEl }, { ...options });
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

export type { AsciiObjectInstance, AsciiObjectOptions };

export default AsciiObject;
