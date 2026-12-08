import { MAX_RIPPLES, type MagnifyOptions } from "./MagnifyShaders";

export interface MagnifyRipple { x: number; y: number; r0: number; age: number }

export function drawMagnifyFrame(
  gl: WebGL2RenderingContext, program: WebGLProgram, uniforms: Record<string, WebGLUniformLocation>,
  contentTexture: WebGLTexture, output: HTMLCanvasElement,
  config: Required<MagnifyOptions>, contentMaxX: number, htmlInCanvas: boolean,
  posX: number, posY: number, zoomValue: number, presence: number,
  ripples: MagnifyRipple[], rippleData: Float32Array,
) {
    const dpr = output.width / Math.max(output.clientWidth, 1);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, output.width, output.height);
    gl.disable(gl.SCISSOR_TEST);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    if (presence <= 0.004 && ripples.length === 0) return;

    const R = Math.max(config.size, 8) * presence;
    const alpha = Math.min(presence * 5, 1);
    const cx = posX * dpr;
    const cy = output.height - posY * dpr;

    if (ripples.length === 0) {
      const margin = (R * 0.25 + 160) * dpr;
      const sx = Math.max(0, Math.floor(cx - R * dpr - margin));
      const sy = Math.max(0, Math.floor(cy - R * dpr - margin));
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(
        sx,
        sy,
        Math.min(output.width - sx, Math.ceil((R * dpr + margin) * 2)),
        Math.min(output.height - sy, Math.ceil((R * dpr + margin) * 2)),
      );
    }

    rippleData.fill(0);
    for (let i = 0; i < Math.min(ripples.length, MAX_RIPPLES); i++) {
      const ripple = ripples[i];
      const t = ripple.age / Math.max(config.rippleLife, 0.1);
      rippleData[i * 4] = ripple.x * dpr;
      rippleData[i * 4 + 1] = output.height - ripple.y * dpr;
      rippleData[i * 4 + 2] =
        (ripple.r0 + Math.max(config.rippleSpeed, 1) * ripple.age) * dpr;
      rippleData[i * 4 + 3] = Math.pow(Math.max(1 - t, 0), 2);
    }

    gl.useProgram(program);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, contentTexture);
    gl.uniform1i(uniforms.uContent, 0);
    gl.uniform2f(uniforms.uResolution, output.width, output.height);
    gl.uniform1f(uniforms.uMaxX, contentMaxX);
    gl.uniform1f(uniforms.uHasContent, htmlInCanvas ? 1 : 0);
    gl.uniform1f(uniforms.uDpr, dpr);
    gl.uniform2f(uniforms.uCenter, cx, cy);
    gl.uniform1f(uniforms.uRadius, R * dpr);
    gl.uniform1f(uniforms.uZoom, zoomValue);
    gl.uniform1f(uniforms.uAlpha, alpha);
    gl.uniform3f(
      uniforms.uColor,
      config.color[0],
      config.color[1],
      config.color[2],
    );
    gl.uniform1f(uniforms.uHud, Math.min(Math.max(config.hud, 0), 1));
    gl.uniform1f(uniforms.uRing, config.ring ? 1 : 0);
    gl.uniform1f(uniforms.uCross, config.crosshair ? 1 : 0);
    gl.uniform1f(uniforms.uTicks, config.ticks ? 1 : 0);
    gl.uniform1f(uniforms.uBrackets, config.brackets ? 1 : 0);
    gl.uniform1f(uniforms.uDot, config.dot ? 1 : 0);
    gl.uniform1f(uniforms.uGrid, config.grid ? 1 : 0);
    gl.uniform1f(uniforms.uAberration, Math.max(config.aberration, 0));
    gl.uniform1f(uniforms.uHaze, Math.min(Math.max(config.haze, 0), 1));
    gl.uniform4fv(uniforms["uRipples[0]"], rippleData);
    gl.uniform1f(uniforms.uRippleWidth, Math.max(config.rippleWidth, 0.5));
    gl.uniform1f(
      uniforms.uRippleBendWidth,
      Math.max(config.rippleBendWidth, 1),
    );
    gl.uniform1f(uniforms.uRippleBend, Math.max(config.rippleBend, 0));
    gl.uniform1f(uniforms.uRippleGlow, Math.max(config.rippleGlow, 0));
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.disable(gl.SCISSOR_TEST);
}
