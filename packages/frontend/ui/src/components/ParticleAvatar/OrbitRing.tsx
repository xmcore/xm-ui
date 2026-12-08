import { createSignal, createMemo, onSettled, createUniqueId } from 'solid-js';
import type { JSX } from '@solidjs/web';

export interface OrbitRingProps {
  /** 围绕头像公转的文本（如用户昵称、称号或 VIP 标识） */
  text?: string;
  /** 环绕主体尺寸 (px)，默认 72 */
  size?: number;
  /** 轨道主半长轴半径 (px)，缺省自动推导为 size * 1.08 */
  radius?: number;
  /** 轨道立体倾角 (度)，默认 -14° */
  tiltAngle?: number;
  /** 公转角速度系数，默认 1.0 */
  speed?: number;
  /** 星环轨道与文字颜色，默认跟随主题色 */
  color?: string;
  /** 是否展示发光星轨线条，默认 true */
  showTrack?: boolean;
  /** 是否展示伴生流光星点，默认 true */
  showSparkle?: boolean;
  /** 是否允许跟随鼠标悬停加速，默认 true */
  interactive?: boolean;
  children?: JSX.Element;
  class?: string;
}

/** 3D 土星倾角行星星环（Saturn Ring）公转装饰器：后半段在头像后 (z:1)，前半段在头像前 (z:20) */
export function OrbitRing(props: OrbitRingProps) {
  const instanceId = createUniqueId();
  let frontTextRef: SVGTextPathElement | undefined;
  let backTextRef: SVGTextPathElement | undefined;
  let sparkleRef: SVGGElement | undefined;

  const [hovering, setHovering] = createSignal(false);

  const size = () => props.size || 72;
  const rx = () => props.radius || Math.round(size() * 1.08);
  const ry = () => Math.round(rx() * 0.38);
  const svgWidth = () => Math.round(rx() * 2 + 44);
  const svgHeight = () => Math.round(ry() * 2 + 40);
  const cx = () => svgWidth() / 2;
  const cy = () => svgHeight() / 2;
  const tiltAngle = () => props.tiltAngle ?? -14;
  const color = () => (props.color && props.color.trim()) || 'var(--brand, #2f7ef6)';

  const frontOrbitD = createMemo(() => `M ${cx() - rx()} ${cy()} A ${rx()} ${ry()} 0 0 0 ${cx() + rx()} ${cy()}`);
  const backOrbitD = createMemo(() => `M ${cx() - rx()} ${cy()} A ${rx()} ${ry()} 0 0 1 ${cx() + rx()} ${cy()}`);

  const frontOrbitPathId = createMemo(() => `orbit-front-${instanceId}`);
  const backOrbitPathId = createMemo(() => `orbit-back-${instanceId}`);

  const rawText = () => (props.text || '').trim();
  const hasText = () => rawText().length > 0;
  const formattedText = createMemo(() => {
    const t = rawText();
    if (!t) return '';
    return t.includes('✦') || t.includes('·') || t.includes('♪') ? t : `✦ ${t} ✦`;
  });

  const fontSize = createMemo(() => {
    const s = size();
    const len = rawText().length;
    const base = s < 56 ? 7.5 : s < 85 ? 8.5 : s < 130 ? 9.8 : 11.5;
    if (len > 16) return `${(base * 0.76).toFixed(1)}px`;
    if (len > 10) return `${(base * 0.86).toFixed(1)}px`;
    return `${base}px`;
  });

  const letterSpacing = createMemo(() => (rawText().length <= 6 ? '0.8px' : '0.25px'));

  const textPct = createMemo(() => {
    const len = rawText().length;
    if (len <= 4) return 24;
    if (len <= 8) return 35;
    if (len <= 14) return 48;
    return 64;
  });

  onSettled(() => {
    if (typeof window === 'undefined') return;
    let animId = 0;
    let lastTime = 0;
    let phase = 0;
    const baseDuration = 16;

    const loop = (now: number) => {
      if (!lastTime) lastTime = now;
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      const currentSpeed = (props.speed ?? 1.0) * (hovering() && props.interactive !== false ? 1.8 : 1.0);
      phase = (phase + (dt * currentSpeed) / baseDuration) % 1;

      const pct = textPct();

      if (hasText()) {
        if (phase < 0.5) {
          const p = phase / 0.5;
          const offset = -pct + (100 + pct) * p;
          const opacity = p < 0.06 ? p / 0.06 : p > 0.94 ? (1 - p) / 0.06 : 1;
          if (frontTextRef) {
            frontTextRef.setAttribute('startOffset', `${offset.toFixed(2)}%`);
            frontTextRef.setAttribute('opacity', opacity.toFixed(3));
          }
          if (backTextRef) backTextRef.setAttribute('opacity', '0');
        } else {
          const p = (phase - 0.5) / 0.5;
          const offset = 100 - (100 + pct) * p;
          const opacity = (p < 0.06 ? p / 0.06 : p > 0.94 ? (1 - p) / 0.06 : 1) * 0.72;
          if (backTextRef) {
            backTextRef.setAttribute('startOffset', `${offset.toFixed(2)}%`);
            backTextRef.setAttribute('opacity', opacity.toFixed(3));
          }
          if (frontTextRef) frontTextRef.setAttribute('opacity', '0');
        }
      }

      if (sparkleRef) {
        const theta = phase * Math.PI * 2;
        const sx = cx() - rx() * Math.cos(theta);
        const sy = cy() + ry() * Math.sin(theta);
        sparkleRef.setAttribute('transform', `translate(${sx.toFixed(2)}, ${sy.toFixed(2)})`);
        const sinT = Math.sin(theta);
        sparkleRef.setAttribute('opacity', (sinT > 0 ? 0.98 : 0.55).toFixed(2));
      }

      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  });

  const trackVisibility = () => (props.showTrack === false ? 'hidden' : 'visible');
  const textDisplay = () => (hasText() ? undefined : 'none');
  const sparkleDisplay = () => (props.showSparkle === false ? 'none' : undefined);

  return (
    <div
      class={`relative inline-flex items-center justify-center shrink-0 ${props.class || ''}`}
      style={{
        width: `${size()}px`,
        height: `${size()}px`,
        'aspect-ratio': '1 / 1',
        'flex-shrink': '0',
        'vertical-align': 'middle',
        position: 'relative',
        overflow: 'visible',
      }}
      onPointerEnter={() => setHovering(true)}
      onPointerLeave={() => setHovering(false)}
    >
      {/* ── 1. 星轨后半段 (Z-Index: 1，位于头像背后) ── */}
      <svg
        viewBox={`0 0 ${svgWidth()} ${svgHeight()}`}
        class="absolute pointer-events-none overflow-visible"
        style={{
          width: `${svgWidth()}px`,
          height: `${svgHeight()}px`,
          top: '50%',
          left: '50%',
          transform: `translate(-50%, -50%) rotate(${tiltAngle()}deg)`,
          'z-index': 1,
        }}
      >
        <defs>
          <path id={backOrbitPathId()} d={backOrbitD()} fill="none" />
        </defs>

        {/* 背面星轨底衬光带 + 清晰轻盈星轨虚线 */}
        <path
          d={backOrbitD()}
          fill="none"
          stroke={color()}
          stroke-width="3.6"
          stroke-linecap="round"
          stroke-opacity="0.08"
          visibility={trackVisibility()}
        />
        <path
          d={backOrbitD()}
          fill="none"
          stroke={color()}
          stroke-width="1.5"
          stroke-dasharray="5 3.5"
          stroke-linecap="round"
          stroke-opacity="0.38"
          visibility={trackVisibility()}
        />

        {/* 背部公转铭文文字 */}
        <text
          font-size={fontSize()}
          font-weight="700"
          stroke="#ffffff"
          stroke-width="1.8"
          stroke-linejoin="round"
          letter-spacing={letterSpacing()}
          dy="-3.5"
          opacity="0.82"
          style={{ display: textDisplay(), fill: color(), 'paint-order': 'stroke fill' }}
        >
          <textPath ref={backTextRef} href={`#${backOrbitPathId()}`} startOffset="100%" opacity="0">
            {formattedText()}
          </textPath>
        </text>
      </svg>

      {/* ── 2. 行星核心挂载槽 (Z-Index: 10，居于环心) ── */}
      <div
        class="relative z-10 flex items-center justify-center shrink-0"
        style={{
          width: `${size()}px`,
          height: `${size()}px`,
          'aspect-ratio': '1 / 1',
        }}
      >
        {props.children}
      </div>

      {/* ── 3. 星轨前半段 (Z-Index: 20，位于头像前侧) ── */}
      <svg
        viewBox={`0 0 ${svgWidth()} ${svgHeight()}`}
        class="absolute pointer-events-none overflow-visible"
        style={{
          width: `${svgWidth()}px`,
          height: `${svgHeight()}px`,
          top: '50%',
          left: '50%',
          transform: `translate(-50%, -50%) rotate(${tiltAngle()}deg)`,
          'z-index': 20,
        }}
      >
        <defs>
          <path id={frontOrbitPathId()} d={frontOrbitD()} fill="none" />
        </defs>

        {/* 正面立体星环轨道：轻盈主题色光晕 + 白色立体隔离边 + 淡雅主题色实线 */}
        <path
          d={frontOrbitD()}
          fill="none"
          stroke={color()}
          stroke-width="4.4"
          stroke-linecap="round"
          stroke-opacity="0.08"
          visibility={trackVisibility()}
        />
        <path
          d={frontOrbitD()}
          fill="none"
          stroke="#ffffff"
          stroke-width="3.6"
          stroke-linecap="round"
          stroke-opacity="0.88"
          visibility={trackVisibility()}
        />
        <path
          d={frontOrbitD()}
          fill="none"
          stroke={color()}
          stroke-width="1.8"
          stroke-linecap="round"
          stroke-opacity="0.48"
          visibility={trackVisibility()}
        />

        {/* 正面高光铭文文字（沿轨道下方微偏，不遮盖主轨道线条） */}
        <text
          font-size={fontSize()}
          font-weight="800"
          stroke="#ffffff"
          stroke-width="2.2"
          stroke-linejoin="round"
          letter-spacing={letterSpacing()}
          dy="4.5"
          style={{ display: textDisplay(), fill: color(), 'paint-order': 'stroke fill' }}
        >
          <textPath ref={frontTextRef} href={`#${frontOrbitPathId()}`} startOffset={`-${textPct()}%`}>
            {formattedText()}
          </textPath>
        </text>

        {/* 伴生流光四角星 */}
        <g ref={sparkleRef} class="pointer-events-none" style={{ display: sparkleDisplay() }}>
          <path
            d="M 0 -5.2 L 1.4 -1.4 L 5.2 0 L 1.4 1.4 L 0 5.2 L -1.4 1.4 L -5.2 0 L -1.4 -1.4 Z"
            stroke="#ffffff"
            stroke-width="1.1"
            style={{ fill: color(), 'paint-order': 'stroke fill' }}
          />
        </g>
      </svg>
    </div>
  );
}
