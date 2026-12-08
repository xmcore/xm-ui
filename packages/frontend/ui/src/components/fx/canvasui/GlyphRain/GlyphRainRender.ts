import type { GlyphRainOptions } from "./GlyphRainTypes";

export function drawGlyphRainFrame(
  gl: WebGL2RenderingContext, program: WebGLProgram, uniforms: Record<string, WebGLUniformLocation>,
  contentTexture: WebGLTexture, atlasTexture: WebGLTexture, wakeTexture: WebGLTexture,
  output: HTMLCanvasElement, content: Element, config: Required<GlyphRainOptions>,
  dpr: number, time: number, htmlInCanvas: boolean,
  atlasCount: number, atlasGrid: number,
  stirVal: number, wakeSpanVal: number, wakeTouched: boolean, pageLum: number,
) {
    gl.useProgram(program);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, contentTexture);
    gl.uniform1i(uniforms.uContent, 0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, atlasTexture);
    gl.uniform1i(uniforms.uAtlas, 1);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, wakeTexture);
    gl.uniform1i(uniforms.uWake, 2);
    gl.uniform2f(uniforms.uResolution, output.width, output.height);
    gl.uniform1f(uniforms.uTime, time);
    gl.uniform1f(uniforms.uCell, Math.min(Math.max(config.cell, 8), 64) * dpr);
    gl.uniform1f(uniforms.uGlyphCount, atlasCount);
    gl.uniform1f(uniforms.uAtlasGrid, atlasGrid);
    gl.uniform3f(
      uniforms.uColor,
      config.color[0],
      config.color[1],
      config.color[2],
    );
    gl.uniform3f(
      uniforms.uHeadColor,
      config.headColor[0],
      config.headColor[1],
      config.headColor[2],
    );
    gl.uniform1f(uniforms.uSpeed, Math.min(Math.max(config.speed, 0.05), 3));
    gl.uniform1f(
      uniforms.uSpeedVar,
      Math.min(Math.max(config.speedVariance, 0), 1),
    );
    gl.uniform1f(uniforms.uDensity, Math.min(Math.max(config.density, 0), 1));
    gl.uniform1f(uniforms.uTrail, Math.min(Math.max(config.trail, 0.2), 3));
    gl.uniform1f(uniforms.uGlow, Math.min(Math.max(config.glow, 0), 3));
    gl.uniform1f(uniforms.uMutate, Math.min(Math.max(config.mutate, 0), 4));
    gl.uniform1f(uniforms.uFlicker, Math.min(Math.max(config.flicker, 0), 1));
    gl.uniform1f(
      uniforms.uLayers,
      Math.round(Math.min(Math.max(config.layers, 1), 3)),
    );
    gl.uniform1f(uniforms.uDim, Math.min(Math.max(config.dim, 0), 1));
    gl.uniform1f(uniforms.uLight, Math.min(Math.max(config.light, 0), 3));
    gl.uniform1f(
      uniforms.uLightRadius,
      Math.min(Math.max(config.lightRadius, 20), 600) * dpr,
    );
    gl.uniform1f(uniforms.uLightHeight, Math.max(config.lightHeight, 4) * dpr);
    gl.uniform1f(uniforms.uRelief, Math.min(Math.max(config.relief, 0), 2));
    gl.uniform1f(uniforms.uStir, wakeTouched ? stirVal : 0);
    gl.uniform1f(uniforms.uScroll, content.scrollTop * dpr);
    gl.uniform1f(uniforms.uPageLum, pageLum);
    gl.uniform1f(uniforms.uHasContent, htmlInCanvas ? 1 : 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, output.width, output.height);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
}
