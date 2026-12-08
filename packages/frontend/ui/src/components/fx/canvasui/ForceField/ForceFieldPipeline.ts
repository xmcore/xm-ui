import { linkGlProgram } from "../shared/glVanillaUtils";
import { VERT, BRIGHT_FRAG, KAWASE_DOWN_FRAG, KAWASE_UP_FRAG, COMPOSITE_FRAG } from "./ForceFieldShaders";
import { FIELD_FRAG } from "./ForceFieldFieldShader";
import { MAX_HITS, SHAPE_INDEX, REVEAL_INDEX, type ForceFieldOptions } from "./ForceFieldTypes";

interface Target {
  texture: WebGLTexture;
  emissionTexture: WebGLTexture | null;
  framebuffer: WebGLFramebuffer;
  width: number;
  height: number;
  float: boolean;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);
const MIPS = 4;

export function createForceFieldPipeline(gl: WebGL2RenderingContext, hdr: boolean) {
  const fieldPass = linkGlProgram(gl, VERT, FIELD_FRAG, "ForceField");
  const brightPass = linkGlProgram(gl, VERT, BRIGHT_FRAG, "ForceFieldBright");
  const downPass = linkGlProgram(gl, VERT, KAWASE_DOWN_FRAG, "ForceFieldDown");
  const upPass = linkGlProgram(gl, VERT, KAWASE_UP_FRAG, "ForceFieldUp");
  const compositePass = linkGlProgram(gl, VERT, COMPOSITE_FRAG, "ForceFieldComposite");
  const passes = [fieldPass, brightPass, downPass, upPass, compositePass];

  function makeTexture() {
    const t = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  }
  function allocPixels(w: number, h: number, float: boolean) {
    if (float && hdr) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  }
  function makeTarget(w: number, h: number, emission = false, float = false): Target {
    const texture = makeTexture(); allocPixels(w, h, float);
    let emissionTexture: WebGLTexture | null = null;
    if (emission) { emissionTexture = makeTexture(); allocPixels(w, h, true); }
    const framebuffer = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    if (emissionTexture) {
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, emissionTexture, 0);
      gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { texture, emissionTexture, framebuffer, width: w, height: h, float };
  }
  function resizeTarget(t: Target, w: number, h: number) {
    if (t.width === w && t.height === h) return;
    t.width = w; t.height = h;
    gl.bindTexture(gl.TEXTURE_2D, t.texture); allocPixels(w, h, t.float);
    if (t.emissionTexture) { gl.bindTexture(gl.TEXTURE_2D, t.emissionTexture); allocPixels(w, h, true); }
  }

  const sceneTarget = makeTarget(2, 2, true);
  const brightTarget = makeTarget(2, 2, false, true);
  const downTargets: Target[] = [], upTargets: Target[] = [];
  for (let i = 0; i < MIPS; i++) {
    downTargets.push(makeTarget(2, 2, false, true));
    upTargets.push(makeTarget(2, 2, false, true));
  }

  function resize(width: number, height: number) {
    resizeTarget(sceneTarget, width, height);
    let bw = Math.max(1, width >> 1), bh = Math.max(1, height >> 1);
    resizeTarget(brightTarget, bw, bh);
    for (let i = 0; i < MIPS; i++) { bw = Math.max(1, bw >> 1); bh = Math.max(1, bh >> 1); resizeTarget(downTargets[i], bw, bh); }
    for (let i = MIPS - 1; i >= 0; i--) {
      const up = i === 0 ? brightTarget : downTargets[i - 1];
      resizeTarget(upTargets[i], up.width, up.height);
    }
  }
  function bindTex(unit: number, tex: WebGLTexture) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex); }
  function drawQuad() { gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }

  function render(args: {
    width: number; height: number; dpr: number; time: number; pageLum: number;
    mouseX: number; mouseY: number; scrollTop: number; htmlInCanvas: boolean;
    contentTexture: WebGLTexture; hitPos: Float32Array; hitTime: Float32Array;
    config: Required<Omit<ForceFieldOptions, "onHit">> & { onHit?: ForceFieldOptions["onHit"] };
  }) {
    const { width, height, dpr, time, pageLum, mouseX, mouseY, scrollTop, htmlInCanvas, contentTexture, hitPos, hitTime, config } = args;
    gl.bindFramebuffer(gl.FRAMEBUFFER, sceneTarget.framebuffer);
    gl.viewport(0, 0, width, height);
    gl.useProgram(fieldPass.program);
    const fu = fieldPass.uniforms;
    bindTex(0, contentTexture); gl.uniform1i(fu.uContent, 0);
    gl.uniform2f(fu.uResolution, width, height); gl.uniform1f(fu.uTime, time);
    gl.uniform1f(fu.uShape, SHAPE_INDEX[config.shape] ?? 0);
    gl.uniform3f(fu.uColor, config.color[0], config.color[1], config.color[2]);
    gl.uniform3f(fu.uEdgeColor, config.edgeColor[0], config.edgeColor[1], config.edgeColor[2]);
    gl.uniform1f(fu.uOpacity, clamp(config.opacity, 0, 1)); gl.uniform1f(fu.uCellScale, clamp(config.cellScale, 4, 80));
    gl.uniform1f(fu.uLineWidth, clamp(config.lineWidth, 0.005, 0.2)); gl.uniform1f(fu.uGridOpacity, clamp(config.gridOpacity, 0, 1));
    gl.uniform1f(fu.uGridRevealMode, REVEAL_INDEX[config.gridReveal] ?? 2);
    gl.uniform1f(fu.uGridRevealStrength, clamp(config.gridRevealStrength, 0, 3));
    gl.uniform1f(fu.uGridRevealRadius, clamp(config.gridRevealRadius, 60, 800) * dpr);
    gl.uniform1f(fu.uGridFade, clamp(config.gridFade, 0.02, 1));
    gl.uniform1f(fu.uFlashSpeed, clamp(config.flashSpeed, 0, 4)); gl.uniform1f(fu.uFlashIntensity, clamp(config.flashIntensity, 0, 1));
    gl.uniform1f(fu.uFlowScale, clamp(config.flowScale, 0.5, 12)); gl.uniform1f(fu.uFlowSpeed, clamp(config.flowSpeed, 0, 4));
    gl.uniform1f(fu.uFlowIntensity, clamp(config.flowIntensity, 0, 4));
    gl.uniform1f(fu.uEdgeGlow, clamp(config.edgeGlow, 0, 4)); gl.uniform1f(fu.uEdgeFalloff, clamp(config.edgeFalloff, 0.02, 0.6));
    gl.uniform1f(fu.uReveal, clamp(config.reveal, 0, 1));
    gl.uniform1f(fu.uDissolveScale, clamp(config.dissolveScale, 0.5, 12));
    gl.uniform1f(fu.uDissolveWidth, clamp(config.dissolveWidth, 0.005, 0.2));
    gl.uniform1f(fu.uDissolveGlow, clamp(config.dissolveGlow, 0, 12));
    gl.uniform2fv(fu.uHitPos, hitPos); gl.uniform1fv(fu.uHitTime, hitTime);
    gl.uniform1f(fu.uRippleSpeed, clamp(config.rippleSpeed, 0.1, 4));
    gl.uniform1f(fu.uRippleWidth, clamp(config.rippleWidth, 0.01, 0.4));
    gl.uniform1f(fu.uRippleBlend, clamp(config.rippleBlend, 0, 1));
    gl.uniform1f(fu.uRippleDuration, clamp(config.rippleDuration, 0.3, 5));
    gl.uniform1f(fu.uRippleIntensity, clamp(config.rippleIntensity, 0, 8));
    gl.uniform1f(fu.uRippleMaxRadius, clamp(config.rippleMaxRadius, 0.1, 2));
    gl.uniform1f(fu.uImpactRadius, clamp(config.impactRadius, 0, 0.5));
    gl.uniform1f(fu.uRefraction, clamp(config.refraction, 0, 60));
    gl.uniform1f(fu.uAberration, clamp(config.aberration, 0, 8));
    gl.uniform1f(fu.uHaze, clamp(config.haze, 0, 2));
    gl.uniform1f(fu.uPageReact, clamp(config.pageReact, 0, 1));
    gl.uniform1f(fu.uTint, clamp(config.tint, 0, 1));
    gl.uniform2f(fu.uMouse, mouseX * dpr, height - mouseY * dpr);
    gl.uniform1f(fu.uHoverGlow, clamp(config.hoverGlow, 0, 3));
    gl.uniform1f(fu.uHoverRadius, clamp(config.hoverRadius, 40, 600) * dpr);
    gl.uniform1f(fu.uHoverCharge, clamp(config.hoverCharge, 0, 2));
    gl.uniform1f(fu.uHideOnHover, config.hideOnHover ? 1 : 0);
    gl.uniform1f(fu.uScroll, scrollTop * dpr); gl.uniform1f(fu.uDim, clamp(config.dim, 0, 1));
    gl.uniform1f(fu.uHasContent, htmlInCanvas ? 1 : 0); gl.uniform1f(fu.uPageLum, pageLum);
    drawQuad();

    const bloomOn = config.bloom > 0.001;
    if (bloomOn) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, brightTarget.framebuffer);
      gl.viewport(0, 0, brightTarget.width, brightTarget.height);
      gl.useProgram(brightPass.program);
      bindTex(0, sceneTarget.emissionTexture!); gl.uniform1i(brightPass.uniforms.uScene, 0);
      gl.uniform1f(brightPass.uniforms.uThreshold, clamp(config.bloomThreshold, 0, 1));
      drawQuad();
      let src: Target = brightTarget;
      for (let i = 0; i < MIPS; i++) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, downTargets[i].framebuffer);
        gl.viewport(0, 0, downTargets[i].width, downTargets[i].height);
        gl.useProgram(downPass.program);
        bindTex(0, src.texture); gl.uniform1i(downPass.uniforms.uScene, 0);
        gl.uniform2f(downPass.uniforms.uTexel, 0.5 / src.width, 0.5 / src.height);
        drawQuad(); src = downTargets[i];
      }
      for (let i = MIPS - 1; i >= 0; i--) {
        const base = i === 0 ? brightTarget : downTargets[i - 1];
        gl.bindFramebuffer(gl.FRAMEBUFFER, upTargets[i].framebuffer);
        gl.viewport(0, 0, upTargets[i].width, upTargets[i].height);
        gl.useProgram(upPass.program);
        bindTex(0, src.texture); gl.uniform1i(upPass.uniforms.uScene, 0);
        bindTex(1, base.texture); gl.uniform1i(upPass.uniforms.uBase, 1);
        gl.uniform2f(upPass.uniforms.uTexel, 1 / src.width, 1 / src.height);
        drawQuad(); src = upTargets[i];
      }
    }

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, width, height);
    gl.useProgram(compositePass.program);
    bindTex(0, sceneTarget.texture); gl.uniform1i(compositePass.uniforms.uScene, 0);
    bindTex(1, bloomOn ? upTargets[0].texture : sceneTarget.texture);
    gl.uniform1i(compositePass.uniforms.uBloom, 1);
    gl.uniform1f(compositePass.uniforms.uBloomStrength, bloomOn ? clamp(config.bloom, 0, 3) : 0);
    gl.uniform1f(compositePass.uniforms.uGrain, clamp(config.grain, 0, 1));
    gl.uniform1f(compositePass.uniforms.uTime, time); gl.uniform1f(compositePass.uniforms.uPageLum, pageLum);
    drawQuad();
  }

  function dispose() {
    gl.deleteTexture(sceneTarget.texture);
    if (sceneTarget.emissionTexture) gl.deleteTexture(sceneTarget.emissionTexture);
    gl.deleteFramebuffer(sceneTarget.framebuffer);
    gl.deleteTexture(brightTarget.texture); gl.deleteFramebuffer(brightTarget.framebuffer);
    for (const t of [...downTargets, ...upTargets]) { gl.deleteTexture(t.texture); gl.deleteFramebuffer(t.framebuffer); }
    for (const p of passes) { gl.deleteProgram(p.program); gl.deleteShader(p.vertexShader); gl.deleteShader(p.fragmentShader); }
  }

  return { resize, render, dispose };
}
