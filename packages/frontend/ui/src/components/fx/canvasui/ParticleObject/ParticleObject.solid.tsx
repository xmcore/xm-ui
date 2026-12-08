/** @jsxImportSource solid-js */

import { createTrackedEffect, onCleanup, onSettled } from "solid-js";
import type { JSX } from '@solidjs/web';
import { omit } from "../../../../utils/solidCompat";

import {
  createParticleObject,
  type ParticleObjectInstance,
  type ParticleObjectOptions,
} from "./ParticleObjectVanilla";

export interface ParticleObjectProps extends ParticleObjectOptions {
  class?: string;
  style?: JSX.CSSProperties;
}

export function ParticleObject(props: ParticleObjectProps) {
  const options = omit(props, 'class', 'style');
  let canvasEl!: HTMLCanvasElement;
  let instance: ParticleObjectInstance | null = null;

  onSettled(() => {
    instance = createParticleObject({ canvas: canvasEl }, { ...options });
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

export type { ParticleObjectInstance, ParticleObjectOptions };

export default ParticleObject;
