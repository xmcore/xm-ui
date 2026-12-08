import { createEffect } from 'solid-js';
import { filePreviewPlayback } from '../FilePreview/filePreviewPlayback';

/** 把当前 VideoPlayer 登记成文件预览的播放源，供拖出桌面的唱片回控。 */
export function useFilePreviewPlayback(
  key: () => string | undefined,
  playing: () => boolean,
  toggle: () => void,
) {
  createEffect(
    () => key() || '',
    (id) => {
      if (!id) return;
      filePreviewPlayback.attach(id, toggle);
      return () => filePreviewPlayback.detach(id);
    },
  );
  createEffect(
    () => ({ id: key() || '', on: playing() }),
    ({ id, on }) => {
      if (id) filePreviewPlayback.report(id, on);
    },
  );
}
