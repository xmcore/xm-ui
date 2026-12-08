/* eslint-disable @typescript-eslint/no-namespace */
/** @jsxImportSource solid-js */

import { createTrackedEffect, createSignal, onCleanup, onSettled, Show, untrack } from "solid-js";
import type { JSX } from '@solidjs/web';
import { omit } from "../../../../utils/solidCompat";
import { guardHtmlInCanvas } from "../htmlInCanvasGuard";

import {
  createPeel,
  supportsHtmlInCanvas,
  type PeelInstance,
  type PeelOptions,
} from "./PeelVanilla";

declare module "solid-js" {
  namespace JSX {
    interface ExplicitAttributes {
      layoutsubtree: string;
      content: string;
    }
  }
}

export interface PeelProps extends PeelOptions {
  /** The content that peels away. */
  children: JSX.Element;
  /** The content revealed underneath the peel. */
  under?: JSX.Element;
  class?: string;
  style?: JSX.CSSProperties;
}

export function Peel(props: PeelProps) {
  const options = omit(props, 'children', 'under', 'class', 'style');
  const [mounted, setMounted] = createSignal(false);
  const [supported, setSupported] = createSignal(false);
  const [failed, setFailed] = createSignal(false);
  const native = () => supported() && !failed();

  let sourceEl!: HTMLCanvasElement;
  let outputEl!: HTMLCanvasElement;
  let underEl: HTMLDivElement | undefined;
  let instance: PeelInstance | null = null;
  const [contentEl, setContentEl] = createSignal<HTMLDivElement>();

  onSettled(() => {
    setSupported(supportsHtmlInCanvas());
    setMounted(true);
  });

  createTrackedEffect(() => {
    const contentRoot = contentEl();
    if (!mounted() || !contentRoot || !native()) return;
    const initialOptions = untrack(() => ({ ...options }));
    const next = createPeel(
      {
        source: sourceEl,
        content: contentRoot,
        output: outputEl,
        under: underEl,
        onCaptureError: () => setFailed(true),
      },
      initialOptions,
    );
    instance = next;
    if (!next) setFailed(true);
    const stopGuard = next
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
      <Show
        when={native()}
        fallback={
          <div
            class="group/peel relative w-full h-full overflow-hidden rounded-[inherit]"
          >
            <div class="w-full h-full transition-transform duration-300 ease-out group-hover/peel:translate-x-1 group-hover/peel:-translate-y-0.5">
              {props.children}
            </div>
            <div
              aria-hidden="true"
              class="pointer-events-none absolute top-0 right-0 w-0 h-0 transition-all duration-300 ease-out group-hover/peel:w-7 group-hover/peel:h-7"
              style={{
                background: 'linear-gradient(225deg, rgba(var(--brand-rgb),0.18) 45%, rgba(255,255,255,0.95) 50%, rgba(15,23,42,0.08) 54%, transparent 60%)',
                'border-bottom-left-radius': '6px',
              }}
            />
          </div>
        }
      >
        <div
          ref={underEl}
          style={{
            position: "absolute",
            inset: "0",
            overflow: "hidden",
            visibility: "hidden",
          }}
        >
          {props.under}
        </div>
        <canvas
          ref={sourceEl}
          layoutsubtree="true"
          content="drawable"
          style={{
            position: "absolute",
            inset: "0",
            width: "100%",
            height: "100%",
            "pointer-events": "none",
          }}
        >
          <div
            ref={setContentEl}
            style={{
              position: "relative",
              width: "100%",
              height: "100%",
              overflow: "hidden",
              "pointer-events": "auto",
            }}
          >
            {props.children}
          </div>
        </canvas>
        <canvas
          ref={outputEl}
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: "0",
            width: "100%",
            height: "100%",
            "pointer-events": "none",
          }}
        />
      </Show>
    </div>
  );
}

export type { PeelInstance, PeelOptions };

export default Peel;
