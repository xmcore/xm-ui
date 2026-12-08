import { Show } from '../utils/solidCompat';
export function getFileIconClass(contentType: string, filename: string): string {
  const type = (contentType || '').toLowerCase();
  const name = (filename || '').toLowerCase();
  
  if (type.includes('pdf') || name.endsWith('.pdf')) return 'i-carbon-document-pdf text-[rgba(239,68,68,0.8)]';
  if (type.includes('word') || name.endsWith('.docx') || name.endsWith('.doc')) return 'i-carbon-document-word-processor text-[rgba(59,130,246,0.8)]';
  if (type.includes('excel') || type.includes('spreadsheet') || name.endsWith('.xlsx') || name.endsWith('.xls')) return 'i-carbon-document-horizontal text-[rgba(34,197,94,0.8)]';
  if (type.includes('zip') || type.includes('rar') || type.includes('7z') || type.includes('compress')) return 'i-carbon-zip text-[rgba(234,179,8,0.8)]';
  if (type.startsWith('audio/')) return 'i-carbon-music text-[rgba(168,85,247,0.8)]';
  if (type.startsWith('text/') || name.endsWith('.txt') || name.endsWith('.md')) return 'i-carbon-document-preliminary text-[rgba(107,114,128,0.8)]';
  if (type.includes('json') || type.includes('xml') || type.includes('js')) return 'i-carbon-code text-[rgba(99,102,241,0.8)]';
  
  return 'i-carbon-document text-[var(--text-muted)]';
}

export interface FileIconProps {
  contentType?: string;
  filename?: string;
  url?: string;
  class?: string;
  iconClass?: string;
}

export function FileIcon(props: FileIconProps) {
  const isImage = () => props.contentType?.startsWith('image/');
  const isVideo = () => props.contentType?.startsWith('video/');
  
  return (
    <div class={`${props.class || 'w-8 h-8 rounded border border-[var(--border)]'} flex overflow-hidden flex-shrink-0 bg-[var(--bg-secondary)] relative group/icon items-center justify-center`}>
      <Show 
        when={isImage() || isVideo()}
        fallback={
          <span class={`${getFileIconClass(props.contentType || '', props.filename || '')} ${props.iconClass || 'text-xl'}`} />
        }
      >
        <Show when={isImage()}>
           {/* 默认占位图 */}
           <div class="absolute inset-0 flex items-center justify-center z-0">
             <span class="i-carbon-image text-[var(--text-muted)] text-lg" />
           </div>
           {/* 真实图片 */}
           <Show when={props.url}>
             <img 
               src={props.url} 
               class="absolute inset-0 w-full h-full object-cover z-10" 
               alt="thumb" 
               loading="lazy"
               onError={(e) => {
                 e.currentTarget.style.opacity = '0';
               }}
             />
           </Show>
        </Show>
        <Show when={isVideo()}>
          <video src={props.url} class="w-full h-full object-cover" preload="metadata" muted />
        </Show>
      </Show>
    </div>
  );
}
