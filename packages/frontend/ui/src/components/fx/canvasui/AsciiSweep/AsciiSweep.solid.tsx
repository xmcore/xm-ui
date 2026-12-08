/* eslint-disable @typescript-eslint/no-namespace */
/** @jsxImportSource solid-js */

import { children, createTrackedEffect, createSignal, onCleanup, onSettled, untrack } from "solid-js";
import type { JSX } from '@solidjs/web';
import { omit } from "../../../../utils/solidCompat";
import { guardHtmlInCanvas } from "../htmlInCanvasGuard";

import {
  createAsciiSweep,
  supportsHtmlInCanvas,
  type AsciiSweepBlend,
  type AsciiSweepCharset,
  type AsciiSweepInstance,
  type AsciiSweepOptions,
} from "./AsciiSweepVanilla";

declare module "solid-js" {
  namespace JSX {
    interface ExplicitAttributes {
      layoutsubtree: string;
      content: string;
    }
  }
}

export interface AsciiSweepProps extends AsciiSweepOptions {
  /** The first panel. */
  children: JSX.Element;
  /** The second panel, swapped in when index is 1. */
  alternate?: JSX.Element;
  /** Which panel to show. Changing it sweeps to that panel. */
  index?: number;
  /** Flip the sweep 180 degrees when sweeping back to the first panel. */
  directional?: boolean;
  class?: string;
  style?: JSX.CSSProperties;
}

const panelStyle: JSX.CSSProperties = {
  position: "absolute",
  inset: "0",
  width: "100%",
  height: "100%",
  overflow: "auto",
};

export function AsciiSweep(props: AsciiSweepProps) {
  const options = omit(props, 'children', 'alternate', 'index', 'directional', 'class', 'style');
  const first = children(() => props.children);
  const second = children(() => props.alternate);
  const [mounted, setMounted] = createSignal(false);
  const [supported, setSupported] = createSignal(false);
  const [failed, setFailed] = createSignal(false);
  const [ready, setReady] = createSignal(false);
  const native = () => supported() && !failed();

  // Before the engine runs, the panels would paint stacked on top of each
  // other. Hide all but the starting one so the first frame is clean. Once the
  // engine is ready it owns stacking, and this stops being rendered.
  const layerStyle = (slot: 0 | 1): JSX.CSSProperties =>
    ready() || slot === ((props.index ?? 0) >= 1 ? 1 : 0)
      ? panelStyle
      : { ...panelStyle, visibility: "hidden" };

  let sourceAEl!: HTMLCanvasElement;
  let sourceBEl!: HTMLCanvasElement;
  let outputEl!: HTMLCanvasElement;
  let instance: AsciiSweepInstance | null = null;
  const [contentAEl, setContentAEl] = createSignal<HTMLDivElement>();
  const [contentBEl, setContentBEl] = createSignal<HTMLDivElement>();

  onSettled(() => {
    setSupported(supportsHtmlInCanvas());
    setMounted(true);
  });

  createTrackedEffect(() => {
    const contentA = contentAEl();
    const contentB = contentBEl();
    if (!mounted() || !contentA || !contentB) return;
    const useNative = native();
    const initialOptions = untrack(() => ({ ...options }));
    const next = createAsciiSweep(
      {
        slots: [
          { source: sourceAEl, content: contentA },
          { source: sourceBEl, content: contentB },
        ],
        output: outputEl,
      },
      initialOptions,
    );
    instance = next;
    if (useNative && !next) setFailed(true);
    if (next) {
      setReady(true);
      // Re-capture once every panel is visible, so the panel that started
      // hidden is not baked into the textures as blank.
      queueMicrotask(() => next.capture());
    }
    const stopGuard =
      useNative && next
        ? guardHtmlInCanvas({
            source: sourceAEl,
            output: outputEl,
            onFallback: () => setFailed(true),
          })
        : undefined;
    onCleanup(() => {
      stopGuard?.();
      next?.destroy();
      if (instance === next) instance = null;
      setReady(false);
    });
  });

  createTrackedEffect(() => {
    instance?.setOptions({ ...options });
  });

  createTrackedEffect(() => {
    const slot = (props.index ?? 0) >= 1 ? 1 : 0;
    const directional = props.directional ?? true;
    const base = untrack(() => options.angle ?? 0);
    if (!instance || instance.current() === slot) return;
    instance.sweep(slot, {
      angle: directional && slot === 0 ? base + 180 : base,
    });
  });

  return (
    <div class={props.class} style={{ position: "relative", ...props.style }}>
      <canvas
        ref={sourceAEl}
        layoutsubtree="true"
        content="drawable"
        style={native() ? layerStyle(0) : { display: "none" }}
      >
        {native() ? (
          <div
            ref={setContentAEl}
            style={{
              position: "relative",
              width: "100%",
              height: "100%",
              overflow: "auto",
            }}
          >
            {first()}
          </div>
        ) : null}
      </canvas>
      <canvas
        ref={sourceBEl}
        layoutsubtree="true"
        content="drawable"
        style={native() ? layerStyle(1) : { display: "none" }}
      >
        {native() ? (
          <div
            ref={setContentBEl}
            style={{
              position: "relative",
              width: "100%",
              height: "100%",
              overflow: "auto",
            }}
          >
            {second()}
          </div>
        ) : null}
      </canvas>
      {!native() ? (
        <>
          <div ref={setContentAEl} style={layerStyle(0)}>
            {first()}
          </div>
          <div ref={setContentBEl} style={layerStyle(1)}>
            {second()}
          </div>
        </>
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
          "z-index": "1",
          "pointer-events": "none",
        }}
      />
    </div>
  );
}

export type {
  AsciiSweepBlend,
  AsciiSweepCharset,
  AsciiSweepInstance,
  AsciiSweepOptions,
};

export default AsciiSweep;
