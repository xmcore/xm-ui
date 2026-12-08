export type PaintableCanvas = HTMLCanvasElement & {
  requestPaint?: () => void;
  onpaint?: (() => void) | null;
};

export type ElementImageContext = CanvasRenderingContext2D & {
  drawElementImage?: (element: Element, x: number, y: number) => void;
};

export function supportsHtmlInCanvas(): boolean {
  if (typeof document === "undefined") return false;
  const probe = document.createElement("canvas") as PaintableCanvas;
  const ctx = probe.getContext("2d") as ElementImageContext | null;
  return Boolean(
    ctx &&
    typeof ctx.drawElementImage === "function" &&
    typeof probe.requestPaint === "function",
  );
}

export interface CanvasUiGlSetup {
  gl: WebGL2RenderingContext;
  sourceCtx: ElementImageContext | null;
  paintable: PaintableCanvas;
  htmlInCanvas: boolean;
  program: WebGLProgram;
  uniforms: Record<string, WebGLUniformLocation>;
  quad: WebGLBuffer | null;
  contentTexture: WebGLTexture;
  vertexShader: WebGLShader;
  fragmentShader: WebGLShader;
}

export function linkGlProgram(
  gl: WebGL2RenderingContext,
  vertSource: string,
  fragSource: string,
  label: string,
): {
  program: WebGLProgram;
  uniforms: Record<string, WebGLUniformLocation>;
  vertexShader: WebGLShader;
  fragmentShader: WebGLShader;
} {
  const compile = (type: number, text: string): WebGLShader => {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, text);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error(`${label} shader error:`, gl.getShaderInfoLog(shader));
    }
    return shader;
  };
  const vertexShader = compile(gl.VERTEX_SHADER, vertSource);
  const fragmentShader = compile(gl.FRAGMENT_SHADER, fragSource);
  const program = gl.createProgram()!;
  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);
  const uniforms: Record<string, WebGLUniformLocation> = {};
  const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < count; i++) {
    const info = gl.getActiveUniform(program, i)!;
    uniforms[info.name] = gl.getUniformLocation(program, info.name)!;
  }
  return { program, uniforms, vertexShader, fragmentShader };
}

export function initCanvasUiBase(
  source: HTMLCanvasElement,
  content: Element,
  output: HTMLCanvasElement,
  opts: { mipmap?: boolean; onPaintDirty: () => void },
) {
  const gl = output.getContext("webgl2", {
    alpha: true,
    depth: false,
    stencil: false,
    antialias: false,
    premultipliedAlpha: true,
  });
  if (!gl || gl.isContextLost()) return null;

  const sourceCtx = source.getContext("2d") as ElementImageContext | null;
  const paintable = source as PaintableCanvas;
  const htmlInCanvas = Boolean(
    sourceCtx &&
    typeof sourceCtx.drawElementImage === "function" &&
    typeof paintable.requestPaint === "function",
  );
  if (htmlInCanvas) {
    paintable.onpaint = () => {
      try {
        sourceCtx!.reset();
        sourceCtx!.drawElementImage!(content, 0, 0);
        opts.onPaintDirty();
      } catch {}
    };
  }

  const contentTexture = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, contentTexture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, opts.mipmap ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]));
  if (opts.mipmap) gl.generateMipmap(gl.TEXTURE_2D);

  return { gl, sourceCtx, paintable, htmlInCanvas, contentTexture };
}

export function createFullscreenQuad(gl: WebGL2RenderingContext) {
  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  return quad;
}

export function initCanvasUiWebGL2(
  source: HTMLCanvasElement,
  content: Element,
  output: HTMLCanvasElement,
  vertSource: string,
  fragSource: string,
  opts: { label: string; mipmap?: boolean; onPaintDirty: () => void },
): CanvasUiGlSetup | null {
  const base = initCanvasUiBase(source, content, output, opts);
  if (!base) return null;
  const { gl } = base;
  const linked = linkGlProgram(gl, vertSource, fragSource, opts.label);
  const quad = createFullscreenQuad(gl);
  return { ...base, ...linked, quad };
}
