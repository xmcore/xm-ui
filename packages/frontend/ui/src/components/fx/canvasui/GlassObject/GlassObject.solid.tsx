/** @jsxImportSource solid-js */

import { createTrackedEffect, onCleanup, onSettled } from "solid-js";
import type { JSX } from '@solidjs/web';
import { omit } from "../../../../utils/solidCompat";

import {
  createGlassObject,
  type GlassObjectInstance,
  type GlassObjectOptions,
} from "./GlassObjectVanilla";

export interface GlassObjectProps extends GlassObjectOptions {
  class?: string;
  style?: JSX.CSSProperties;
}

export function GlassObject(props: GlassObjectProps) {
  const options = omit(props, 'class', 'style');
  let canvasEl!: HTMLCanvasElement;
  let instance: GlassObjectInstance | null = null;

  onSettled(() => {
    instance = createGlassObject({ canvas: canvasEl }, { ...options });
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

export type { GlassObjectInstance, GlassObjectOptions };

export default GlassObject;
