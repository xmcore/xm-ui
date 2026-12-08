import { createEffect, Show, createSignal, createTrackedEffect } from '../utils/solidCompat';
import { Dialog } from './Dialog';
import { Textarea } from './Textarea';
import { Button } from './Button';
import { writeSystemClipboardText } from '@xmcore/utils'

export interface AccountEditSlotInfo {
  id: string;
  nickname: string;
  avatar: string;
  cookies: string;
  status?: string;
  douyinId?: string;
  following?: string;
  follower?: string;
  liked?: string;
  signature?: string;
}

export interface AccountEditModalProps {
  open: boolean;
  onClose: () => void;
  slot: AccountEditSlotInfo | null | undefined;
  onSave: (slotId: string, info: { nickname: string; avatar: string; cookies: string }) => void;
  onStartLogin?: (slotId: string) => void;
}

export function AccountEditModal(props: AccountEditModalProps) {
  const [cookies, setCookies] = createSignal('');
  const [showScanConfirm, setShowScanConfirm] = createSignal(false);
  const [showCookieDialog, setShowCookieDialog] = createSignal(false);
  const [copied, setCopied] = createSignal(false);

  createTrackedEffect(() => {
    if (props.slot) {
      setCookies(props.slot.cookies || '');
    }
  });

  const handleSaveCookie = () => {
    if (!props.slot) return;
    props.onSave(props.slot.id, {
      nickname: props.slot.nickname || '',
      avatar: props.slot.avatar || '',
      cookies: cookies()
    });
    setShowCookieDialog(false);
  };

  const executeStartLogin = () => {
    if (props.slot && props.onStartLogin) {
      props.onStartLogin(props.slot.id);
      setShowScanConfirm(false);
      props.onClose();
    }
  };

  const handleCopyCookies = () => {
    writeSystemClipboardText(cookies());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      <Dialog
        open={props.open}
        onClose={props.onClose}
        disableDrag={true}
        title={props.slot ? `管理账号 (账号 ${props.slot.id})` : '管理账号'}
        width="520px"
        contentClass="bg-[var(--bg-card)]"
      >
        <div class="p-6 flex flex-col gap-4 text-left select-none">
          
          {/* 精美抖音账号画像与操作卡片 */}
          <div class="p-4.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] flex flex-col gap-4 relative overflow-hidden">
            
            {/* 头像、昵称及右侧小操作按钮组 */}
            <div class="flex items-start justify-between gap-3 w-full">
              <div class="flex items-center gap-3.5 min-w-0">
                <div class="w-13 h-13 rounded-full overflow-hidden border-2 border-[var(--border-subtle)] shrink-0 shadow-sm">
                  <Show when={props.slot?.avatar} fallback={
                    <div class="w-full h-full bg-[rgba(244,63,94,0.1)] flex items-center justify-center font-black text-rose-500 text-lg">
                      {props.slot?.nickname ? props.slot.nickname.slice(0, 1) : 'D'}
                    </div>
                  }>
                    <img src={props.slot?.avatar} class="w-full h-full object-cover" />
                  </Show>
                </div>
                <div class="flex flex-col min-w-0">
                  <span class="text-base font-black text-[var(--text-primary)] truncate">
                    {props.slot?.nickname || '未绑定抖音号'}
                  </span>
                  <Show when={props.slot?.douyinId} fallback={
                    <span class="text-[11px] text-[var(--text-muted)]">点击右侧按钮扫码抓取数据</span>
                  }>
                    <span class="text-[11px] text-[var(--text-muted)] font-mono select-all mt-0.5">
                      抖音号：{props.slot?.douyinId}
                    </span>
                  </Show>
                </div>
              </div>

              {/* 图标形式的操作动作组 */}
              <Show when={props.slot && props.slot.status !== 'locked'}>
                <div class="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => {
                      setShowScanConfirm(true);
                    }}
                    title="重新扫码抓取"
                    class={`p-2 rounded-xl transition-all border outline-none flex items-center justify-center cursor-pointer ${
                      showScanConfirm()
                        ? 'bg-[rgba(244,63,94,0.1)] border-[rgba(244,63,94,0.3)] text-rose-400'
                        : 'bg-[var(--bg-card)] hover:bg-[rgba(244,63,94,0.1)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-rose-400'
                    }`}
                  >
                    <div class="i-carbon-qr-code text-base" />
                  </button>
                  <button
                    onClick={() => {
                      setShowCookieDialog(true);
                    }}
                    title="管理 Cookies"
                    class={`p-2 rounded-xl transition-all border outline-none flex items-center justify-center cursor-pointer ${
                      showCookieDialog()
                        ? 'bg-[rgba(16,185,129,0.1)] border-[rgba(16,185,129,0.3)] text-emerald-400'
                        : 'bg-[var(--bg-card)] hover:bg-[rgba(16,185,129,0.1)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-emerald-400'
                    }`}
                  >
                    <div class="i-carbon-cookie text-base" />
                  </button>
                </div>
              </Show>
            </div>

            {/* 画像统计区块（关注、粉丝、获赞） */}
            <Show when={props.slot && props.slot.status !== 'unbound' && props.slot.status !== 'locked'}>
              <div class="grid grid-cols-3 gap-2.5 shrink-0 border-t border-[var(--border-subtle)] pt-3">
                <div class="p-2.5 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-center flex flex-col">
                  <span class="text-[9px] text-[var(--text-muted)] font-black uppercase tracking-wider">关注</span>
                  <span class="text-sm font-black text-rose-500 mt-0.5">{props.slot?.following || '0'}</span>
                </div>
                <div class="p-2.5 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-center flex flex-col">
                  <span class="text-[9px] text-[var(--text-muted)] font-black uppercase tracking-wider">粉丝</span>
                  <span class="text-sm font-black text-rose-500 mt-0.5">{props.slot?.follower || '0'}</span>
                </div>
                <div class="p-2.5 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-center flex flex-col">
                  <span class="text-[9px] text-[var(--text-muted)] font-black uppercase tracking-wider">获赞</span>
                  <span class="text-sm font-black text-rose-500 mt-0.5">{props.slot?.liked || '0'}</span>
                </div>
              </div>
              
              {/* 个性签名 */}
              <Show when={props.slot?.signature}>
                <div class="text-[11px] text-[var(--text-secondary)] italic border-t border-[var(--border-subtle)] pt-3 flex items-start gap-1">
                  <span class="i-carbon-quotes text-[12px] text-[var(--text-muted)] shrink-0 mt-0.5" />
                  <span class="line-clamp-2">{props.slot?.signature}</span>
                </div>
              </Show>
            </Show>

          </div>

          {/* 底部面板关闭操作栏 */}
          <div class="flex items-center justify-end mt-2">
            <Button
              variant="outline"
              size="md"
              class="px-8 py-2 rounded-xl font-bold text-xs"
              onClick={props.onClose}
            >
              完成
            </Button>
          </div>

        </div>
      </Dialog>

      {/* 1. 重新扫码抓取：全局 Dialog 弹窗 */}
      <Dialog
        open={showScanConfirm()}
        onClose={() => setShowScanConfirm(false)}
        title="扫码抓取确认"
        width="420px"
        contentClass="bg-[var(--bg-card)]"
      >
        <div class="p-6 flex flex-col gap-4 text-left select-none">
          <div class="flex items-start gap-3 text-rose-500">
            <span class="i-carbon-warning text-xl shrink-0 mt-0.5" />
            <div class="flex flex-col gap-1">
              <span class="text-sm font-black">确定重新扫码吗？</span>
              <span class="text-xs text-[var(--text-muted)] leading-normal">
                执行此操作将打开抖音窗口。成功登录后，大仓将自动抓取该小号的最新的头像、昵称、粉丝和网页端 Cookies 并覆盖当前席位的所有现有配置。
              </span>
            </div>
          </div>
          <div class="flex items-center justify-end gap-3.5 border-t border-[var(--border-subtle)] pt-4 mt-2">
            <Button size="sm" variant="outline" class="px-5 rounded-lg text-xs" onClick={() => setShowScanConfirm(false)}>
              取消
            </Button>
            <Button size="sm" variant="primary" class="bg-rose-600 hover:bg-rose-500 text-white font-bold px-5 rounded-lg text-xs" onClick={executeStartLogin}>
              确认重新扫码
            </Button>
          </div>
        </div>
      </Dialog>

      {/* 2. Cookies 管理：全局 Dialog 弹窗 */}
      <Dialog
        open={showCookieDialog()}
        onClose={() => setShowCookieDialog(false)}
        title="管理 Cookies"
        width="500px"
        contentClass="bg-[var(--bg-card)]"
      >
        <div class="p-6 flex flex-col gap-4 text-left select-none">
          <div class="flex items-center justify-between">
            <span class="text-xs font-black text-[var(--text-secondary)] flex items-center gap-1.5">
              <span class="i-carbon-cookie text-emerald-400 text-base" />
              当前席位 Cookies 数据
            </span>
            <button 
              onClick={handleCopyCookies}
              class="text-[10px] text-emerald-400 hover:text-emerald-300 font-bold flex items-center gap-1 bg-[rgba(16,185,129,0.1)] hover:bg-[rgba(16,185,129,0.15)] py-1 px-2.5 rounded-lg border border-[rgba(16,185,129,0.2)] transition-all outline-none cursor-pointer"
            >
              <span class="i-carbon-copy text-xs" />
              {copied() ? '已复制' : '复制'}
            </button>
          </div>
          <Textarea
            value={cookies()}
            onInput={(e) => setCookies(e.currentTarget.value)}
            placeholder="passport_csrf_token=...; sessionid=..."
            rows={7}
            class="text-[11px] font-mono text-[var(--text-primary)] bg-[var(--bg-secondary)] border-[var(--border-subtle)] focus:border-[rgba(16,185,129,0.5)]"
          />
          <div class="flex items-center justify-end gap-3.5 border-t border-[var(--border-subtle)] pt-4 mt-1">
            <Button size="sm" variant="outline" class="px-5 rounded-lg text-xs" onClick={() => setShowCookieDialog(false)}>
              取消
            </Button>
            <Button size="sm" variant="primary" class="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-5 rounded-lg text-xs" onClick={handleSaveCookie}>
              保存修改
            </Button>
          </div>
        </div>
      </Dialog>
    </>
  );
}
