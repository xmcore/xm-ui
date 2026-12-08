import type { GridOptions } from "./GridTypes";

export function drawGridPasses(
  gl: WebGL2RenderingContext,
  tilePass: { program: WebGLProgram; uniforms: Record<string, WebGLUniformLocation> },
  mainPass: { program: WebGLProgram; uniforms: Record<string, WebGLUniformLocation> },
  tileFbo: WebGLFramebuffer | null, tileTexture: WebGLTexture | null,
  contentTexture: WebGLTexture, trailTexture: WebGLTexture,
  output: HTMLCanvasElement, tilesX: number, tilesY: number,
  vanishX: number, vanishY: number, trailCount: number,
  htmlInCanvas: boolean, contentMaxX: number, config: Required<GridOptions>,
) {
    const scale = output.width / Math.max(output.clientWidth, 1);
    const tilePx = Math.max(config.tileSize, 8) * scale;


    gl.useProgram(tilePass.program);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, trailTexture);
    gl.uniform1i(tilePass.uniforms.uTrail, 0);
    gl.uniform1i(tilePass.uniforms.uTrailCount, trailCount);
    gl.uniform1f(tilePass.uniforms.uWorldPerTile, tilePx / output.height);
    gl.uniform1f(
      tilePass.uniforms.uWaveSpeed,
      Math.max(config.waveSpeed, 0.01),
    );
    gl.uniform1f(tilePass.uniforms.uFrequency, config.frequency);
    gl.uniform1f(
      tilePass.uniforms.uWaveWidth,
      Math.max(config.waveWidth, 0.01),
    );
    gl.uniform1f(tilePass.uniforms.uFadeTime, Math.max(config.fadeTime, 0.1));
    gl.uniform1f(tilePass.uniforms.uAmplitude, config.amplitude);
    gl.uniform1f(tilePass.uniforms.uJitter, config.jitter);
    gl.uniform1f(tilePass.uniforms.uMaxLift, Math.max(config.maxLift, 0.01));
    gl.bindFramebuffer(gl.FRAMEBUFFER, tileFbo);
    gl.viewport(0, 0, tilesX, tilesY);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    gl.useProgram(mainPass.program);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, contentTexture);
    gl.uniform1i(mainPass.uniforms.uContent, 0);
    gl.uniform1f(mainPass.uniforms.uHasContent, htmlInCanvas ? 1 : 0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, tileTexture);
    gl.uniform1i(mainPass.uniforms.uTiles, 1);
    gl.activeTexture(gl.TEXTURE0);
    gl.uniform2f(mainPass.uniforms.uResolution, output.width, output.height);
    gl.uniform2i(mainPass.uniforms.uGridTiles, tilesX, tilesY);
    gl.uniform1f(mainPass.uniforms.uTilePx, tilePx);
    gl.uniform1f(mainPass.uniforms.uGapPx, Math.max(config.gap, 0) * scale);
    gl.uniform1f(
      mainPass.uniforms.uCornerPx,
      Math.max(config.cornerRadius, 0) * scale,
    );
    gl.uniform1f(
      mainPass.uniforms.uLiftPx,
      Math.max(config.liftHeight, 0) * scale,
    );
    gl.uniform1f(
      mainPass.uniforms.uPersp,
      Math.max(config.perspective, 100) * scale,
    );
    gl.uniform2f(
      mainPass.uniforms.uVanish,
      (0.5 + (vanishX - 0.5) * config.tilt) * output.width,
      (0.5 + (0.5 - vanishY) * config.tilt) * output.height,
    );
    gl.uniform1f(mainPass.uniforms.uShading, config.shading);
    gl.uniform3f(
      mainPass.uniforms.uTint,
      config.tint[0],
      config.tint[1],
      config.tint[2],
    );
    gl.uniform1f(mainPass.uniforms.uTintStrength, config.tintStrength);
    gl.uniform1f(mainPass.uniforms.uMaxX, contentMaxX);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, output.width, output.height);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
}
