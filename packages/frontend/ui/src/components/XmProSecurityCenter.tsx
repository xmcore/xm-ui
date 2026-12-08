import { createSignal, Show, For } from '../utils/solidCompat';
import { Card } from './Card';
import { Button } from './Button';
import { Dialog } from './Dialog';
import { Input } from './Input';
import { toast } from './Toast';

/**
 * XmProSecurityCenter — 安全中心与设备管理器组件
 *
 * 提供可视化的二重身份验证 (2FA) 绑定配置，以及实时的登录设备会话列表与踢除管理。
 * 采用基于容器宽度的弹性自适应布局（flex-wrap），窄容器自动上下堆叠、宽容器左右并排，避免挤压重叠。
 */
export function XmProSecurityCenter() {
  const [is2FAEnabled, setIs2FAEnabled] = createSignal(false);
  const [show2FAModal, setShow2FAModal] = createSignal(false);
  const [otpCode, setOtpCode] = createSignal('');

  const [sessions, setSessions] = createSignal([
    { id: '1', device: 'MacBook Pro 16"', os: 'macOS 14.2', ip: '183.14.88.204', location: '中国·广东·深圳', current: true, date: '当前在线' },
    { id: '2', device: 'iPhone 15 Pro', os: 'iOS 17.5', ip: '117.136.38.12', location: '中国·广东·广州', current: false, date: '2 小时前' },
    { id: '3', device: 'Edge Browser - Windows 11', os: 'Windows 11', ip: '220.181.38.148', location: '中国·北京', current: false, date: '3 天前' },
  ]);

  const [logs] = createSignal([
    { id: 1, action: '修改账户登录密码', time: '2026-05-25 14:22', status: '成功', ip: '183.14.88.204' },
    { id: 2, action: '绑定邮箱验证', time: '2026-05-24 09:15', status: '成功', ip: '183.14.88.204' },
    { id: 3, action: '敏感接口 API Key 检索', time: '2026-05-22 18:04', status: '敏感警告', ip: '117.136.38.12' },
  ]);

  const handleEnable2FA = () => {
    if (otpCode().length !== 6) {
      toast.error('请输入完整的 6 位验证码');
      return;
    }
    setIs2FAEnabled(true);
    setShow2FAModal(false);
    setOtpCode('');
    toast.success('Google 2FA 二重身份验证已成功绑定激活');
  };

  const handleDisable2FA = () => {
    setIs2FAEnabled(false);
    toast.success('双重身份验证已成功关闭');
  };

  const handleKickSession = (id: string, device: string) => {
    setSessions(sessions().filter((s) => s.id !== id));
    toast.success(`设备 [${device}] 的会话已强制踢出，对方将自动重定向至登录页。`);
  };

  return (
    <div class="flex flex-wrap items-start gap-4 w-full text-left">
      {/* 2FA 绑定与控制 */}
      <div class="flex-[1_1_250px] min-w-[240px]">
        <Card class="p-4 space-y-3.5 bg-white border border-[var(--border)]">
          <div class="flex items-center gap-3">
            <div class="p-2 rounded-xl bg-[var(--brand-10)] border border-[rgba(var(--brand-rgb),0.2)] text-[var(--brand)] shrink-0">
              <span class="i-carbon-security text-lg" />
            </div>
            <div class="min-w-0">
              <h3 class="text-sm font-700 text-[var(--text-primary)] truncate">多因子身份验证</h3>
              <p class="text-[11px] text-[var(--text-muted)] mt-0.5 truncate">提供极客级账户安全保障</p>
            </div>
          </div>

          <div class="p-3.5 rounded-xl bg-[#f9fafb] border border-[var(--border)] space-y-2.5">
            <div class="flex justify-between items-center gap-2">
              <span class="text-xs font-600 text-[var(--text-primary)] truncate">Google 验证器 (2FA)</span>
              <span
                class={`px-2 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap shrink-0 ${
                  is2FAEnabled()
                    ? 'bg-[rgba(16,185,129,0.1)] text-emerald-600 border border-[rgba(16,185,129,0.2)]'
                    : 'bg-[rgba(245,158,11,0.1)] text-amber-600 border border-[rgba(245,158,11,0.2)]'
                }`}
              >
                {is2FAEnabled() ? '已激活' : '未绑定'}
              </span>
            </div>
            <p class="text-[11px] text-[var(--text-muted)] leading-relaxed">
              激活后，每次登录或修改敏感密钥时，均需输入由 Google Authenticator 生成的动态一次性验证码。
            </p>
            <div class="pt-1">
              <Show
                when={is2FAEnabled()}
                fallback={
                  <Button variant="primary" size="sm" class="w-full whitespace-nowrap" onClick={() => setShow2FAModal(true)}>
                    <span class="i-carbon-add mr-1 shrink-0" /> 立即绑定 2FA
                  </Button>
                }
              >
                <Button
                  variant="outline"
                  size="sm"
                  class="w-full border-[rgba(244,63,94,0.3)] text-rose-500 hover:bg-[rgba(244,63,94,0.08)]"
                  confirmTitle="确定关闭双重验证吗？"
                  confirmDescription="关闭双重验证会降低您的账户安全性"
                  confirmOkVariant="danger"
                  onConfirm={handleDisable2FA}
                >
                  停用 Google 验证器
                </Button>
              </Show>
            </div>
          </div>
        </Card>
      </div>

      {/* 设备管理与安全审计 */}
      <div class="flex-[2_1_420px] min-w-[280px] space-y-4">
        {/* 设备会话 */}
        <Card class="p-4 space-y-3 bg-white border border-[var(--border)]">
          <div>
            <h3 class="text-sm font-700 text-[var(--text-primary)]">当前活动会话与设备管理</h3>
            <p class="text-xs text-[var(--text-secondary)] mt-0.5">允许您查看并强退非授信的登录客户端</p>
          </div>

          <div class="divide-y divide-[var(--border)] border border-[var(--border)] rounded-xl overflow-hidden text-xs">
            <For keyed={false} each={sessions()}>
              {(s) => (
                <div class="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 p-3 hover:bg-[#f9fafb] transition-colors">
                  <div class="flex items-center gap-2.5 min-w-0 flex-1">
                    <span class={`text-lg text-[var(--text-muted)] shrink-0 ${s().device.includes('iPhone') ? 'i-carbon-phone' : 'i-carbon-laptop'}`} />
                    <div class="min-w-0 flex-1">
                      <div class="flex items-center gap-2 flex-wrap">
                        <span class="font-600 text-[var(--text-primary)] truncate">{s().device}</span>
                        <Show when={s().current}>
                          <span class="px-1.5 py-0.5 rounded bg-[var(--brand-10)] border border-[rgba(var(--brand-rgb),0.2)] text-[var(--brand)] text-[9px] font-bold whitespace-nowrap shrink-0">
                            当前会话
                          </span>
                        </Show>
                      </div>
                      <div class="text-[10px] text-[var(--text-muted)] mt-0.5 flex flex-wrap gap-x-3 gap-y-0.5">
                        <span class="whitespace-nowrap">IP: <code class="font-mono text-[var(--brand)]">{s().ip}</code></span>
                        <span class="whitespace-nowrap">归属: {s().location}</span>
                      </div>
                    </div>
                  </div>
                  <div class="flex items-center gap-2.5 shrink-0 ml-auto">
                    <span class="text-[10px] text-[var(--text-muted)] whitespace-nowrap">{s().date}</span>
                    <Show when={!s().current}>
                      <Button
                        size="sm"
                        variant="outline"
                        class="border-[rgba(244,63,94,0.25)] text-rose-500 hover:bg-[rgba(244,63,94,0.08)] whitespace-nowrap"
                        confirmTitle={`确定强退设备「${s().device}」吗？`}
                        confirmDescription="强退后该设备将立即退出登录"
                        confirmOkVariant="danger"
                        onConfirm={() => handleKickSession(s().id, s().device)}
                      >
                        强退
                      </Button>
                    </Show>
                  </div>
                </div>
              )}
            </For>
          </div>
        </Card>

        {/* 审计日志 */}
        <Card class="p-4 space-y-3 bg-white border border-[var(--border)]">
          <div>
            <h3 class="text-sm font-700 text-[var(--text-primary)]">最近敏感安全事件审计</h3>
            <p class="text-xs text-[var(--text-secondary)] mt-0.5">记录账户过去 14 天的重要操作轨迹</p>
          </div>

          <div class="border border-[var(--border)] rounded-xl overflow-hidden text-[11px]">
            <div class="divide-y divide-[var(--border)]">
              <div class="grid grid-cols-[1.4fr_1fr_auto_1fr] px-3 py-2 bg-[#f9fafb] font-600 text-[var(--text-secondary)] gap-2 whitespace-nowrap">
                <span>操作事件</span>
                <span>执行时间</span>
                <span>状态</span>
                <span>操作 IP</span>
              </div>
              <For keyed={false} each={logs()}>
                {(log) => (
                  <div class="grid grid-cols-[1.4fr_1fr_auto_1fr] px-3 py-2.5 items-center gap-2">
                    <span class="font-600 text-[var(--text-primary)] truncate" title={log().action}>{log().action}</span>
                    <span class="text-[var(--text-muted)] truncate">{log().time}</span>
                    <span class="whitespace-nowrap">
                      <span
                        class={`inline-flex px-1.5 py-0.5 rounded text-[9px] font-bold whitespace-nowrap ${
                          log().status === '敏感警告'
                            ? 'bg-[rgba(244,63,94,0.1)] text-rose-500 border border-[rgba(244,63,94,0.2)]'
                            : 'bg-[rgba(16,185,129,0.1)] text-emerald-600'
                        }`}
                      >
                        {log().status}
                      </span>
                    </span>
                    <code class="text-[10px] text-[var(--brand)] font-mono truncate">{log().ip}</code>
                  </div>
                )}
              </For>
            </div>
          </div>
        </Card>
      </div>

      {/* 2FA 绑定弹窗 */}
      <Dialog
        open={show2FAModal()}
        onClose={() => setShow2FAModal(false)}
        title="绑定 Google 二重身份验证"
        width="460px"
        okText="验证并开启"
        cancelText="取消"
        onOk={handleEnable2FA}
      >
        <div class="flex flex-col items-center gap-4 text-center py-1">
          <p class="text-xs text-[var(--text-secondary)]">
            第一步：使用 Google 验证器 APP 扫描下方二维码，或手动输入配对密钥。
          </p>
          <div class="p-3 bg-[#f9fafb] rounded-xl border border-[var(--border)] w-32 h-32 flex items-center justify-center">
            <span class="i-carbon-qr-code text-7xl text-gray-800" />
          </div>
          <div class="w-full p-2.5 bg-[#f9fafb] border border-[var(--border)] rounded-xl flex items-center justify-between gap-2">
            <code class="text-[11px] text-[var(--brand)] font-mono truncate">XM77 CORE GOOGLE SECURE KEY</code>
            <span class="text-[10px] text-[var(--text-muted)] shrink-0">手动配对密钥</span>
          </div>
          <div class="w-full space-y-2 text-left border-t border-[var(--border)] pt-3">
            <label class="text-xs font-600 text-[var(--text-secondary)] block">
              第二步：输入手机 APP 上当前生成的 6 位验证码
            </label>
            <Input
              size="sm"
              placeholder="请输入 6 位动态验证码"
              maxLength={6}
              value={otpCode()}
              onInput={(e) => setOtpCode(e.currentTarget.value.replace(/\D/g, ''))}
              class="w-full font-mono text-center tracking-widest"
            />
          </div>
        </div>
      </Dialog>
    </div>
  );
}
