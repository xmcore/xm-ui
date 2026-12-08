import { ASPECT_RATIO_DIMENSIONS, type DualCameraCaptureResult, type DualCameraFrameBox, type DualCameraLayoutConfig } from './types';

function drawClippedVideo(
  ctx: CanvasRenderingContext2D,
  video: HTMLVideoElement,
  box: DualCameraFrameBox,
  canvasW: number,
  canvasH: number,
) {
  if (!video.videoWidth || !video.videoHeight) return;
  const dx = (box.x / 100) * canvasW;
  const dy = (box.y / 100) * canvasH;
  const dw = (box.width / 100) * canvasW;
  const dh = (box.height / 100) * canvasH;

  ctx.save();
  ctx.beginPath();
  if (box.shape === 'circle') {
    const r = Math.min(dw, dh) / 2;
    ctx.arc(dx + dw / 2, dy + dh / 2, r, 0, Math.PI * 2);
  } else if (box.shape === 'pill') {
    const r = Math.min(dw, dh) / 2;
    ctx.roundRect(dx, dy, dw, dh, r);
  } else if (box.shape === 'rounded') {
    ctx.roundRect(dx, dy, dw, dh, 24);
  } else {
    ctx.rect(dx, dy, dw, dh);
  }
  ctx.clip();

  if (box.mirror) {
    ctx.translate(dx + dw, dy);
    ctx.scale(-1, 1);
  } else {
    ctx.translate(dx, dy);
  }

  const vRatio = video.videoWidth / video.videoHeight;
  const dRatio = dw / dh;
  let sx = 0;
  let sy = 0;
  let sw = video.videoWidth;
  let sh = video.videoHeight;
  if (vRatio > dRatio) {
    sw = video.videoHeight * dRatio;
    sx = (video.videoWidth - sw) / 2;
  } else {
    sh = video.videoWidth / dRatio;
    sy = (video.videoHeight - sh) / 2;
  }
  ctx.drawImage(video, sx, sy, sw, sh, 0, 0, dw, dh);
  ctx.restore();
}

async function captureSingleVideo(video?: HTMLVideoElement): Promise<Blob | null> {
  if (!video || !video.videoWidth || !video.videoHeight) return null;
  const c = document.createElement('canvas');
  c.width = video.videoWidth;
  c.height = video.videoHeight;
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  ctx.drawImage(video, 0, 0, c.width, c.height);
  return new Promise((resolve) => c.toBlob((b) => resolve(b), 'image/jpeg', 0.95));
}

export async function captureDualStageSnapshot(params: {
  layout: DualCameraLayoutConfig;
  primaryVideo?: HTMLVideoElement;
  secondaryVideo?: HTMLVideoElement;
  hasPrimaryStream: boolean;
  hasSecondaryStream: boolean;
}): Promise<DualCameraCaptureResult | null> {
  const { layout, primaryVideo, secondaryVideo, hasPrimaryStream, hasSecondaryStream } = params;
  const dim = ASPECT_RATIO_DIMENSIONS[layout.aspectRatio];
  const canvas = document.createElement('canvas');
  canvas.width = dim.width;
  canvas.height = dim.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, dim.width, dim.height);

  if (primaryVideo && hasPrimaryStream) {
    drawClippedVideo(ctx, primaryVideo, layout.primary, dim.width, dim.height);
  }
  if (secondaryVideo && hasSecondaryStream) {
    if (layout.mode === 'diagonal') {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(dim.width * 0.52, 0);
      ctx.lineTo(dim.width, 0);
      ctx.lineTo(dim.width, dim.height);
      ctx.lineTo(dim.width * 0.36, dim.height);
      ctx.closePath();
      ctx.clip();
      drawClippedVideo(ctx, secondaryVideo, layout.secondary, dim.width, dim.height);
      ctx.restore();
    } else {
      drawClippedVideo(ctx, secondaryVideo, layout.secondary, dim.width, dim.height);
    }
  }

  const compositeBlob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((b) => resolve(b), 'image/jpeg', 0.94),
  );
  if (!compositeBlob) return null;

  const rearEl = layout.swapped ? secondaryVideo : primaryVideo;
  const frontEl = layout.swapped ? primaryVideo : secondaryVideo;
  const [rearBlob, frontBlob] = await Promise.all([
    captureSingleVideo(rearEl),
    captureSingleVideo(frontEl),
  ]);

  return { compositeBlob, rearBlob, frontBlob, width: dim.width, height: dim.height };
}
