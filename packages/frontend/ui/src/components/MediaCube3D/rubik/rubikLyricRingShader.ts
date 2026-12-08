/**
 * rubikLyricRingShader.ts — 歌词光带的字模纹理绘制 + 着色器
 *
 * 字模纹理按通道存三张遮罩：R = 字体填充，G = 辉光（模糊），B = 描边。
 * 着色器里再合成为「深色描边 + 亮色填充 + 品牌色辉光」，任何封面背景上都清晰可读。
 */
export const LYRIC_TEX_W = 2048;
export const LYRIC_TEX_H = 256;

const FONT_STACK = '"PingFang SC","Microsoft YaHei","Noto Sans SC","Segoe UI",system-ui,sans-serif';

/** 把一句歌词画进字槽纹理，返回文字宽度占纹理宽度的比例（供扫光定位） */
export function drawLyricSlot(ctx: CanvasRenderingContext2D, rawText: string): number {
  ctx.globalCompositeOperation = 'source-over';
  ctx.shadowBlur = 0;
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, LYRIC_TEX_W, LYRIC_TEX_H);
  let text = rawText.trim();
  if (!text) return 0.5;

  const maxWidth = LYRIC_TEX_W - 150;
  let px = 150;
  const setFont = () => { ctx.font = `800 ${px}px ${FONT_STACK}`; };
  setFont();
  while (ctx.measureText(text).width > maxWidth && px > 66) {
    px -= 6;
    setFont();
  }
  while (text.length > 4 && ctx.measureText(text).width > maxWidth) {
    text = `${text.slice(0, -2)}…`;
  }
  const width = ctx.measureText(text).width;

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  const x = LYRIC_TEX_W / 2;
  const y = LYRIC_TEX_H / 2 + px * 0.04;

  ctx.shadowColor = '#00ff00';
  ctx.shadowBlur = px * 0.3;
  ctx.fillStyle = '#00ff00';
  ctx.fillText(text, x, y);
  ctx.shadowBlur = 0;
  ctx.shadowColor = 'transparent';

  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = '#0000ff';
  ctx.lineWidth = px * 0.17;
  ctx.strokeText(text, x, y);
  ctx.fillStyle = '#ff0000';
  ctx.fillText(text, x, y);
  ctx.globalCompositeOperation = 'source-over';

  return Math.max(0.05, width / LYRIC_TEX_W);
}

export const LYRIC_RING_VERTEX = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const LYRIC_RING_FRAGMENT = /* glsl */ `
uniform sampler2D uTex0;
uniform sampler2D uTex1;
uniform sampler2D uTex2;
uniform vec3 uAlpha;
uniform vec3 uFocus;
uniform vec3 uFrac;
uniform vec3 uAccent;
uniform float uOffset;
uniform float uSpan;
uniform float uProgress;
uniform float uTime;
uniform float uBass;
uniform float uPulse;
varying vec2 vUv;

const float TAU = 6.28318530718;
const float SLOT_STEP = 2.09439510239;

// 字槽内横向坐标 0..1；背面（环的远半圈，看到的是内壁）水平翻转，保证绕到身后的字依然正读
float slotCoord(float ang, float center, bool back) {
  float d = mod(ang - center + 3.14159265, TAU) - 3.14159265;
  float s = d / uSpan + 0.5;
  return back ? 1.0 - s : s;
}

vec3 slotMask(sampler2D tex, float s) {
  float inside = step(0.0, s) * step(s, 1.0);
  float edge = smoothstep(0.0, 0.05, s) * smoothstep(1.0, 0.95, s) * inside;
  return texture2D(tex, vec2(clamp(s, 0.0, 1.0), vUv.y)).rgb * edge;
}

// 预乘 alpha 合成：辉光 → 描边 → 填充
vec4 shadeSlot(vec3 m, float s, float focus, float frac, float alpha) {
  float t = (s - 0.5) / frac + 0.5;
  float sung = smoothstep(uProgress + 0.03, uProgress - 0.03, t) * focus;
  float head = exp(-pow((t - uProgress) * 12.0, 2.0)) * focus * step(uProgress, 1.05);
  vec3 idle = vec3(0.84, 0.89, 0.97) * (0.5 + 0.5 * focus);
  vec3 hot = mix(vec3(1.0), uAccent, 0.3);
  vec3 fillCol = mix(idle, hot, sung) + head * 0.45;

  float glowA = m.g * (0.14 + 0.42 * sung + 0.5 * head + uBass * 0.35 * focus + uPulse * 0.45);
  float outA = m.b * 0.82;
  vec4 acc = vec4(uAccent * 1.25 * glowA, min(1.0, glowA));
  acc = vec4(vec3(0.015, 0.02, 0.05) * outA, outA) + acc * (1.0 - outA);
  acc = vec4(fillCol * m.r, m.r) + acc * (1.0 - m.r);
  return acc * alpha * (0.42 + 0.58 * focus);
}

void main() {
  bool back = !gl_FrontFacing;
  float ang = vUv.x * TAU;
  float v = vUv.y;

  // 全息玻璃环本体：极淡暗色带 + 上下两道流光轨 + 刻度
  float body = 0.1 * smoothstep(0.0, 0.22, v) * smoothstep(1.0, 0.78, v);
  float rail = smoothstep(0.03, 0.0, abs(v - 0.035)) + smoothstep(0.03, 0.0, abs(v - 0.965));
  float flow = 0.5 + 0.5 * sin(ang * 3.0 - uTime * 1.25);
  float tick = step(0.9, fract(vUv.x * 120.0)) * smoothstep(0.14, 0.06, min(v, 1.0 - v)) * step(0.05, min(v, 1.0 - v));
  float railA = rail * (0.32 + 0.6 * flow * flow + uBass * 0.6 + uPulse * 0.5) + tick * 0.16;
  vec3 railCol = mix(vec3(1.0), uAccent, 0.6);
  vec4 col = vec4(vec3(0.01, 0.015, 0.04) * body, body);
  col = vec4(col.rgb + railCol * railA, min(1.0, col.a + railA * 0.6));

  float s0 = slotCoord(ang, uOffset, back);
  float s1 = slotCoord(ang, uOffset + SLOT_STEP, back);
  float s2 = slotCoord(ang, uOffset + SLOT_STEP * 2.0, back);
  vec4 txt = shadeSlot(slotMask(uTex0, s0), s0, uFocus.x, uFrac.x, uAlpha.x)
           + shadeSlot(slotMask(uTex1, s1), s1, uFocus.y, uFrac.y, uAlpha.y)
           + shadeSlot(slotMask(uTex2, s2), s2, uFocus.z, uFrac.z, uAlpha.z);
  col = txt + col * (1.0 - min(1.0, txt.a));

  if (back) col *= 0.5;
  gl_FragColor = col;
}
`;
