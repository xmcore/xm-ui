export interface GlRenderTarget {
  texture: WebGLTexture;
  fbo: WebGLFramebuffer;
  width: number;
  height: number;
}

export interface GlTargetOptions {
  internalFormat?: number;
  format?: number;
  type?: number;
  filter?: number;
  wrap?: number;
}

export function createGlTarget(
  gl: WebGL2RenderingContext,
  width: number,
  height: number,
  opts: GlTargetOptions = {},
): GlRenderTarget {
  const w = Math.max(1, width);
  const h = Math.max(1, height);
  const filter = opts.filter ?? gl.LINEAR;
  const wrap = opts.wrap ?? gl.CLAMP_TO_EDGE;
  const texture = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    opts.internalFormat ?? gl.RGBA,
    w,
    h,
    0,
    opts.format ?? gl.RGBA,
    opts.type ?? gl.UNSIGNED_BYTE,
    null,
  );
  const fbo = gl.createFramebuffer()!;
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  return { texture, fbo, width: w, height: h };
}

export interface GlDoubleTarget {
  read: GlRenderTarget;
  write: GlRenderTarget;
  swap: () => void;
  dispose: () => void;
}

export function createGlDoubleTarget(
  gl: WebGL2RenderingContext,
  width: number,
  height: number,
  opts: GlTargetOptions = {},
): GlDoubleTarget {
  let read = createGlTarget(gl, width, height, opts);
  let write = createGlTarget(gl, width, height, opts);
  return {
    get read() { return read; },
    get write() { return write; },
    swap() { const t = read; read = write; write = t; },
    dispose() {
      disposeGlTarget(gl, read);
      disposeGlTarget(gl, write);
    },
  };
}

export function disposeGlTarget(gl: WebGL2RenderingContext, target: GlRenderTarget | null | undefined) {
  if (!target) return;
  gl.deleteTexture(target.texture);
  gl.deleteFramebuffer(target.fbo);
}
