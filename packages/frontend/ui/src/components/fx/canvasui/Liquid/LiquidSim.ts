import { createGlTarget, createGlDoubleTarget, disposeGlTarget, type GlDoubleTarget, type GlRenderTarget } from "../shared/glTargets";
import { DT, type LiquidOptions } from "./LiquidTypes";

export interface LiquidProgram {
  program: WebGLProgram;
  uniforms: Record<string, WebGLUniformLocation>;
}

export interface LiquidTargets {
  velocity: GlDoubleTarget;
  dye: GlDoubleTarget;
  pressure: GlDoubleTarget;
  divergence: GlRenderTarget;
  curl: GlRenderTarget;
}

export function stepLiquidSim(
  gl: WebGL2RenderingContext,
  fluidTargets: LiquidTargets,
  programs: {
    curl: LiquidProgram; vorticity: LiquidProgram; divergence: LiquidProgram;
    clear: LiquidProgram; pressure: LiquidProgram; gradient: LiquidProgram; advect: LiquidProgram;
  },
  config: Required<LiquidOptions>,
  delta: number, texelX: number, texelY: number,
  blit: (target: GlRenderTarget | null) => void,
  bindTexture: (texture: WebGLTexture, unit: number) => number,
) {
    gl.disable(gl.BLEND);

    gl.useProgram(programs.curl.program);
    gl.uniform2f(programs.curl.uniforms.texelSize, texelX, texelY);
    gl.uniform1i(
      programs.curl.uniforms.uVelocity,
      bindTexture(fluidTargets.velocity.read.texture, 0),
    );
    blit(fluidTargets.curl);

    gl.useProgram(programs.vorticity.program);
    gl.uniform2f(programs.vorticity.uniforms.texelSize, texelX, texelY);
    gl.uniform1i(
      programs.vorticity.uniforms.uVelocity,
      bindTexture(fluidTargets.velocity.read.texture, 0),
    );
    gl.uniform1i(
      programs.vorticity.uniforms.uCurl,
      bindTexture(fluidTargets.curl.texture, 1),
    );
    gl.uniform1f(programs.vorticity.uniforms.uCurlStrength, config.curl);
    gl.uniform1f(programs.vorticity.uniforms.uDt, DT);
    blit(fluidTargets.velocity.write);
    fluidTargets.velocity.swap();

    gl.useProgram(programs.divergence.program);
    gl.uniform2f(programs.divergence.uniforms.texelSize, texelX, texelY);
    gl.uniform1i(
      programs.divergence.uniforms.uVelocity,
      bindTexture(fluidTargets.velocity.read.texture, 0),
    );
    blit(fluidTargets.divergence);

    gl.useProgram(programs.clear.program);
    gl.uniform1i(
      programs.clear.uniforms.uTexture,
      bindTexture(fluidTargets.pressure.read.texture, 0),
    );
    gl.uniform1f(
      programs.clear.uniforms.uValue,
      Math.pow(config.pressure, delta * 60),
    );
    blit(fluidTargets.pressure.write);
    fluidTargets.pressure.swap();

    gl.useProgram(programs.pressure.program);
    gl.uniform2f(programs.pressure.uniforms.texelSize, texelX, texelY);
    gl.uniform1i(
      programs.pressure.uniforms.uDivergence,
      bindTexture(fluidTargets.divergence.texture, 0),
    );
    for (let i = 0; i < config.pressureIterations; i++) {
      gl.uniform1i(
        programs.pressure.uniforms.uPressure,
        bindTexture(fluidTargets.pressure.read.texture, 1),
      );
      blit(fluidTargets.pressure.write);
      fluidTargets.pressure.swap();
    }

    gl.useProgram(programs.gradient.program);
    gl.uniform2f(programs.gradient.uniforms.texelSize, texelX, texelY);
    gl.uniform1i(
      programs.gradient.uniforms.uPressure,
      bindTexture(fluidTargets.pressure.read.texture, 0),
    );
    gl.uniform1i(
      programs.gradient.uniforms.uVelocity,
      bindTexture(fluidTargets.velocity.read.texture, 1),
    );
    blit(fluidTargets.velocity.write);
    fluidTargets.velocity.swap();

    gl.useProgram(programs.advect.program);
    gl.uniform2f(programs.advect.uniforms.texelSize, texelX, texelY);
    gl.uniform1i(
      programs.advect.uniforms.uVelocity,
      bindTexture(fluidTargets.velocity.read.texture, 0),
    );
    gl.uniform1i(
      programs.advect.uniforms.uSource,
      bindTexture(fluidTargets.velocity.read.texture, 0),
    );
    gl.uniform1f(programs.advect.uniforms.uDt, DT);
    gl.uniform1f(
      programs.advect.uniforms.uDissipation,
      Math.pow(config.velocityDissipation, delta * 60),
    );
    blit(fluidTargets.velocity.write);
    fluidTargets.velocity.swap();

    gl.uniform1i(
      programs.advect.uniforms.uVelocity,
      bindTexture(fluidTargets.velocity.read.texture, 0),
    );
    gl.uniform1i(
      programs.advect.uniforms.uSource,
      bindTexture(fluidTargets.dye.read.texture, 1),
    );
    gl.uniform1f(
      programs.advect.uniforms.uDissipation,
      Math.pow(config.densityDissipation, delta * 60),
    );
    blit(fluidTargets.dye.write);
    fluidTargets.dye.swap();
}

export function createLiquidTargets(gl: WebGL2RenderingContext, simRes: number, dyeRes: number, filtering: number): LiquidTargets {
  return {
    velocity: createGlDoubleTarget(gl, simRes, simRes, { internalFormat: gl.RG16F, format: gl.RG, type: gl.HALF_FLOAT, filter: filtering }),
    dye: createGlDoubleTarget(gl, dyeRes, dyeRes, { internalFormat: gl.RGBA16F, format: gl.RGBA, type: gl.HALF_FLOAT, filter: filtering }),
    divergence: createGlTarget(gl, simRes, simRes, { internalFormat: gl.R16F, format: gl.RED, type: gl.HALF_FLOAT, filter: gl.NEAREST }),
    curl: createGlTarget(gl, simRes, simRes, { internalFormat: gl.R16F, format: gl.RED, type: gl.HALF_FLOAT, filter: gl.NEAREST }),
    pressure: createGlDoubleTarget(gl, simRes, simRes, { internalFormat: gl.R16F, format: gl.RED, type: gl.HALF_FLOAT, filter: gl.NEAREST }),
  };
}

export function releaseLiquidTargets(gl: WebGL2RenderingContext, t: LiquidTargets) {
  disposeGlTarget(gl, t.divergence); disposeGlTarget(gl, t.curl);
  t.velocity.dispose(); t.dye.dispose(); t.pressure.dispose();
}
