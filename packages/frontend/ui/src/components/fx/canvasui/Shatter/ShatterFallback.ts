export function buildFallbackGlassTexture(
  gl: WebGL2RenderingContext,
  contentTexture: WebGLTexture,
  w: number,
  h: number,
) {
  const fallbackCanvas = document.createElement("canvas");
  fallbackCanvas.width = w;
  fallbackCanvas.height = h;
  const fctx = fallbackCanvas.getContext("2d");
  if (!fctx) return;
  const g = fctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, "#111622"); g.addColorStop(0.48, "#182132"); g.addColorStop(1, "#0f141e");
  fctx.fillStyle = g; fctx.fillRect(0, 0, w, h);
  const g2 = fctx.createRadialGradient(w * 0.35, h * 0.25, 10, w * 0.35, h * 0.25, Math.max(w, h) * 0.75);
  g2.addColorStop(0, "rgba(186, 210, 240, 0.28)"); g2.addColorStop(0.5, "rgba(110, 145, 195, 0.12)"); g2.addColorStop(1, "rgba(12, 16, 24, 0)");
  fctx.fillStyle = g2; fctx.fillRect(0, 0, w, h);
  fctx.strokeStyle = "rgba(255, 255, 255, 0.08)"; fctx.lineWidth = 1;
  for (let i = -h; i < w + h; i += 44) {
    fctx.beginPath(); fctx.moveTo(i, 0); fctx.lineTo(i - h * 0.55, h); fctx.stroke();
  }
  gl.bindTexture(gl.TEXTURE_2D, contentTexture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, fallbackCanvas);
}
