import { linkGlProgram } from "../shared/glVanillaUtils";
import { createGlTarget, createGlDoubleTarget, disposeGlTarget, type GlRenderTarget, type GlDoubleTarget } from "../shared/glTargets";
import {
  SIM_VERT, FRAG_SPLAT, FRAG_ADVECT, FRAG_CLEAR, FRAG_DIVERGENCE,
  FRAG_CURL, FRAG_VORTICITY, FRAG_PRESSURE, FRAG_GRADIENT,
  FRAG_BRIGHT, FRAG_BLUR, FRAG_COMPOSITE,
} from "./HexFloatSimShaders";
import { SIM_RES, FLOW_RES, SIM_DT, VELOCITY_DISSIPATION, PRESSURE_DECAY, PRESSURE_ITERATIONS } from "./HexFloatTypes";

export function createHexFloatSim(gl: WebGL2RenderingContext) {
  const halfFloat = Boolean(gl.getExtension("EXT_color_buffer_half_float") || gl.getExtension("EXT_color_buffer_float"));
  const floatOpts = halfFloat ? { internalFormat: gl.RGBA16F, format: gl.RGBA, type: gl.HALF_FLOAT } : {};
  const linkSim = (frag: string) => linkGlProgram(gl, SIM_VERT, frag, "HexFloatSim");

  const splatProgram = linkSim(FRAG_SPLAT);
  const advectProgram = linkSim(FRAG_ADVECT);
  const clearProgram = linkSim(FRAG_CLEAR);
  const divergenceProgram = linkSim(FRAG_DIVERGENCE);
  const curlProgram = linkSim(FRAG_CURL);
  const vorticityProgram = linkSim(FRAG_VORTICITY);
  const pressureProgram = linkSim(FRAG_PRESSURE);
  const gradientProgram = linkSim(FRAG_GRADIENT);
  const brightProgram = linkSim(FRAG_BRIGHT);
  const blurProgram = linkSim(FRAG_BLUR);
  const compositeProgram = linkSim(FRAG_COMPOSITE);
  const passes = [
    splatProgram, advectProgram, clearProgram, divergenceProgram,
    curlProgram, vorticityProgram, pressureProgram, gradientProgram,
    brightProgram, blurProgram, compositeProgram,
  ];

  const simTexel = 1 / SIM_RES;
  const velocity: GlDoubleTarget = createGlDoubleTarget(gl, SIM_RES, SIM_RES, floatOpts);
  const pressure: GlDoubleTarget = createGlDoubleTarget(gl, SIM_RES, SIM_RES, { ...floatOpts, filter: gl.NEAREST });
  const divergence = createGlTarget(gl, SIM_RES, SIM_RES, { ...floatOpts, filter: gl.NEAREST });
  const curl = createGlTarget(gl, SIM_RES, SIM_RES, { ...floatOpts, filter: gl.NEAREST });
  const flow: GlDoubleTarget = createGlDoubleTarget(gl, FLOW_RES, FLOW_RES, floatOpts);

  let sceneTarget: GlRenderTarget | null = null;
  let bloomA: GlRenderTarget | null = null;
  let bloomB: GlRenderTarget | null = null;

  function releasePost() {
    if (sceneTarget) disposeGlTarget(gl, sceneTarget);
    if (bloomA) disposeGlTarget(gl, bloomA);
    if (bloomB) disposeGlTarget(gl, bloomB);
    sceneTarget = null; bloomA = null; bloomB = null;
  }

  function ensurePost(w: number, h: number) {
    if (sceneTarget && sceneTarget.width === w && sceneTarget.height === h) return;
    releasePost();
    sceneTarget = createGlTarget(gl, w, h);
    const bw = Math.max(1, w >> 2), bh = Math.max(1, h >> 2);
    bloomA = createGlTarget(gl, bw, bh);
    bloomB = createGlTarget(gl, bw, bh);
  }

  function blit(target: GlRenderTarget | null, outputW = 0, outputH = 0) {
    if (target) { gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo); gl.viewport(0, 0, target.width, target.height); }
    else { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, outputW, outputH); }
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  function bindTex(texture: WebGLTexture, unit: number): number {
    gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, texture); return unit;
  }

  function applySplat(x: number, y: number, dx: number, dy: number, dye: number, radiusPx: number, outW: number, outH: number) {
    const aspect = outW / Math.max(outH, 1);
    const rUv = Math.max(radiusPx, 40) / Math.max(outH, 1);
    gl.useProgram(splatProgram.program);
    gl.uniform1f(splatProgram.uniforms.uAspect, aspect);
    gl.uniform2f(splatProgram.uniforms.uPoint, x, y);
    gl.uniform1f(splatProgram.uniforms.uRadius, rUv * rUv * 0.28);
    gl.uniform1i(splatProgram.uniforms.uTarget, bindTex(velocity.read.texture, 0));
    gl.uniform3f(splatProgram.uniforms.uColor, dx, dy, 0);
    blit(velocity.write); velocity.swap();
    gl.uniform1i(splatProgram.uniforms.uTarget, bindTex(flow.read.texture, 0));
    gl.uniform3f(splatProgram.uniforms.uColor, dye, 0, 0);
    blit(flow.write); flow.swap();
  }

  function stepSim(delta: number, swirl: number, trail: number) {
    gl.disable(gl.BLEND);
    gl.useProgram(curlProgram.program);
    gl.uniform2f(curlProgram.uniforms.texelSize, simTexel, simTexel);
    gl.uniform1i(curlProgram.uniforms.uVelocity, bindTex(velocity.read.texture, 0));
    blit(curl);

    gl.useProgram(vorticityProgram.program);
    gl.uniform2f(vorticityProgram.uniforms.texelSize, simTexel, simTexel);
    gl.uniform1i(vorticityProgram.uniforms.uVelocity, bindTex(velocity.read.texture, 0));
    gl.uniform1i(vorticityProgram.uniforms.uCurl, bindTex(curl.texture, 1));
    gl.uniform1f(vorticityProgram.uniforms.uCurlStrength, Math.max(swirl, 0));
    gl.uniform1f(vorticityProgram.uniforms.uDt, SIM_DT);
    blit(velocity.write); velocity.swap();

    gl.useProgram(divergenceProgram.program);
    gl.uniform2f(divergenceProgram.uniforms.texelSize, simTexel, simTexel);
    gl.uniform1i(divergenceProgram.uniforms.uVelocity, bindTex(velocity.read.texture, 0));
    blit(divergence);

    gl.useProgram(clearProgram.program);
    gl.uniform1i(clearProgram.uniforms.uTexture, bindTex(pressure.read.texture, 0));
    gl.uniform1f(clearProgram.uniforms.uValue, Math.pow(PRESSURE_DECAY, delta * 60));
    blit(pressure.write); pressure.swap();

    gl.useProgram(pressureProgram.program);
    gl.uniform2f(pressureProgram.uniforms.texelSize, simTexel, simTexel);
    gl.uniform1i(pressureProgram.uniforms.uDivergence, bindTex(divergence.texture, 0));
    for (let i = 0; i < PRESSURE_ITERATIONS; i++) {
      gl.uniform1i(pressureProgram.uniforms.uPressure, bindTex(pressure.read.texture, 1));
      blit(pressure.write); pressure.swap();
    }

    gl.useProgram(gradientProgram.program);
    gl.uniform2f(gradientProgram.uniforms.texelSize, simTexel, simTexel);
    gl.uniform1i(gradientProgram.uniforms.uPressure, bindTex(pressure.read.texture, 0));
    gl.uniform1i(gradientProgram.uniforms.uVelocity, bindTex(velocity.read.texture, 1));
    blit(velocity.write); velocity.swap();

    gl.useProgram(advectProgram.program);
    gl.uniform2f(advectProgram.uniforms.texelSize, simTexel, simTexel);
    gl.uniform1i(advectProgram.uniforms.uVelocity, bindTex(velocity.read.texture, 0));
    gl.uniform1i(advectProgram.uniforms.uSource, bindTex(velocity.read.texture, 0));
    gl.uniform1f(advectProgram.uniforms.uDt, SIM_DT);
    gl.uniform1f(advectProgram.uniforms.uDissipation, Math.pow(VELOCITY_DISSIPATION, delta * 60));
    blit(velocity.write); velocity.swap();

    gl.uniform1i(advectProgram.uniforms.uVelocity, bindTex(velocity.read.texture, 0));
    gl.uniform1i(advectProgram.uniforms.uSource, bindTex(flow.read.texture, 1));
    const flowDissipation = 0.9 + Math.min(Math.max(trail, 0), 1) * 0.08;
    gl.uniform1f(advectProgram.uniforms.uDissipation, Math.pow(flowDissipation, delta * 60));
    blit(flow.write); flow.swap();
  }

  function renderPost(outW: number, outH: number, bloom: number, grain: number, time: number, drawMain: () => void) {
    const bloomOn = bloom > 0.001;
    if (!bloomOn && grain <= 0.001) { blit(null, outW, outH); return; }
    ensurePost(outW, outH);
    gl.bindFramebuffer(gl.FRAMEBUFFER, sceneTarget!.fbo);
    gl.viewport(0, 0, sceneTarget!.width, sceneTarget!.height);
    drawMain();
    if (bloomOn) {
      gl.useProgram(brightProgram.program);
      gl.uniform1i(brightProgram.uniforms.uScene, bindTex(sceneTarget!.texture, 0));
      blit(bloomA!);
      gl.useProgram(blurProgram.program);
      gl.uniform1i(blurProgram.uniforms.uScene, bindTex(bloomA!.texture, 0));
      gl.uniform2f(blurProgram.uniforms.uDir, 1 / bloomA!.width, 0);
      blit(bloomB!);
      gl.uniform1i(blurProgram.uniforms.uScene, bindTex(bloomB!.texture, 0));
      gl.uniform2f(blurProgram.uniforms.uDir, 0, 1 / bloomA!.height);
      blit(bloomA!);
    }
    gl.useProgram(compositeProgram.program);
    gl.uniform1i(compositeProgram.uniforms.uScene, bindTex(sceneTarget!.texture, 0));
    gl.uniform1i(compositeProgram.uniforms.uBloomTex, bindTex((bloomA ?? sceneTarget)!.texture, 1));
    gl.uniform1f(compositeProgram.uniforms.uBloomAmt, bloomOn ? Math.min(Math.max(bloom, 0), 1) * 1.4 : 0);
    gl.uniform1f(compositeProgram.uniforms.uGrainAmt, Math.min(Math.max(grain, 0), 1));
    gl.uniform1f(compositeProgram.uniforms.uTime, time);
    blit(null, outW, outH);
  }

  return {
    get flowTexture() { return flow.read.texture; },
    applySplat,
    stepSim,
    renderPost,
    dispose() {
      velocity.dispose(); pressure.dispose(); flow.dispose();
      disposeGlTarget(gl, divergence); disposeGlTarget(gl, curl);
      releasePost();
      for (const p of passes) { gl.deleteProgram(p.program); gl.deleteShader(p.vertexShader); gl.deleteShader(p.fragmentShader); }
    },
  };
}
