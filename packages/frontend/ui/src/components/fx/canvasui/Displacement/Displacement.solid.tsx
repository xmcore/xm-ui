/* eslint-disable @typescript-eslint/no-namespace */
/** @jsxImportSource solid-js */

import { createTrackedEffect, createSignal, children, onCleanup, onSettled, untrack } from "solid-js";
import type { JSX } from '@solidjs/web';
import { omit } from "../../../../utils/solidCompat";
import { guardHtmlInCanvas } from "../htmlInCanvasGuard";

import {
  createDisplacement,
  supportsHtmlInCanvas,
  type DisplacementInstance,
  type DisplacementOptions,
} from "./DisplacementVanilla";

declare module "solid-js" {
  namespace JSX {
    interface ExplicitAttributes {
      layoutsubtree: string;
      content: string;
    }
  }
}

export interface DisplacementProps extends DisplacementOptions {
  children: JSX.Element;
  class?: string;
  style?: JSX.CSSProperties;
}

export function Displacement(props: DisplacementProps) {
  const options = omit(props, 'children', 'class', 'style');
  const content = children(() => props.children);
  const [mounted, setMounted] = createSignal(false);
  const [supported, setSupported] = createSignal(false);
  const [failed, setFailed] = createSignal(false);
  const native = () => supported() && !failed();

  let sourceEl!: HTMLCanvasElement;
  let outputEl!: HTMLCanvasElement;
  let instance: DisplacementInstance | null = null;
  const [contentEl, setContentEl] = createSignal<HTMLDivElement>();

  onSettled(() => {
    setSupported(supportsHtmlInCanvas());
    setMounted(true);
  });

  createTrackedEffect(() => {
    const contentRoot = contentEl();
    if (!mounted() || !contentRoot) return;
    const useNative = native();
    if (!useNative) return;
    const initialOptions = untrack(() => ({ ...options }));
    const next = createDisplacement(
      { source: sourceEl, content: contentRoot, output: outputEl },
      initialOptions,
    );
    instance = next;
    if (useNative && !next) setFailed(true);
    const stopGuard =
      useNative && next
        ? guardHtmlInCanvas({
            source: sourceEl,
            output: outputEl,
            onFallback: () => setFailed(true),
          })
        : undefined;
    onCleanup(() => {
      stopGuard?.();
      next?.destroy();
      if (instance === next) instance = null;
    });
  });

  createTrackedEffect(() => {
    instance?.setOptions({ ...options });
  });

  return (
    <div class={props.class} style={{ position: "relative", ...props.style }}>
      <canvas
        ref={sourceEl}
        layoutsubtree="true"
        content="drawable"
        style={
          native()
            ? {
                position: "absolute",
                inset: "0",
                width: "100%",
                height: "100%",
              }
            : { display: "none" }
        }
      >
        {native() ? (
          <div
            ref={setContentEl}
            style={{
              position: "relative",
              width: "100%",
              height: "100%",
              overflow: "auto",
            }}
          >
            {content()}
          </div>
        ) : null}
      </canvas>
      {!native() ? (
        <div
          ref={setContentEl}
          style={{
            position: "relative",
            width: "100%",
            height: "100%",
            overflow: "auto",
          }}
        >
          {content()}
        </div>
      ) : null}
      <canvas
        ref={outputEl}
        aria-hidden="true"
        style={{
          display: native() ? "block" : "none",
          position: "absolute",
          inset: "0",
          width: "100%",
          height: "100%",
          "pointer-events": "none",
        }}
      />
    </div>
  );
}

export type { DisplacementInstance, DisplacementOptions };

export default Displacement;
