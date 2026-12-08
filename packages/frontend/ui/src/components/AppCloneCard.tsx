import { Show, For } from 'solid-js';
import { Button } from './Button';
import { Tag } from './Tag';

export interface SandboxInstanceInfo {
  userId: number;
  instanceId: string;
  isRunning: boolean;
  createTime?: number;
}

export interface SandboxedAppInfo {
  packageName: string;
  appName: string;
  versionName?: string;
  iconUri?: string;
  instances: SandboxInstanceInfo[];
}

export interface AppCloneCardProps {
  app: SandboxedAppInfo;
  onLaunchInstance: (packageName: string, userId: number) => void;
  onStopInstance?: (packageName: string, userId: number) => void;
  onCreateNewInstance: (packageName: string) => void;
}

const DEFAULT_APP_ICON = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 24 24' fill='none' stroke='%232563eb' stroke-width='2'><rect x='5' y='2' width='14' height='20' rx='2'/><line x1='12' y1='18' x2='12' y2='18.01'/></svg>";

/**
 * 星码生态通用的 Android 应用多开卡片零件
 * 统一展示应用名称、分身列表、并提供一键多开能力
 */
export function AppCloneCard(props: AppCloneCardProps) {
  return (
    <div class="rounded-xl border border-[rgba(0,0,0,0.06)] bg-white p-4 shadow-sm transition-all hover:border-[var(--brand)]">
      {/* ── 顶部主信息栏 ────────────────────────────────────────── */}
      <div class="flex items-center justify-between gap-3">
        <div class="flex items-center gap-3 min-w-0">
          <img
            src={props.app.iconUri || DEFAULT_APP_ICON}
            alt={props.app.appName}
            class="h-10 w-10 rounded-lg object-cover bg-gray-50 p-1 border border-gray-100 shrink-0"
          />
          <div class="min-w-0">
            <div class="flex items-center gap-2">
              <h4 class="text-sm font-bold text-gray-900 truncate">
                {props.app.appName}
              </h4>
              <Tag size="sm" variant="success">
                {props.app.instances.length} 个分身
              </Tag>
            </div>
            <p class="text-xs text-gray-400 truncate mt-0.5">
              {props.app.packageName}
            </p>
          </div>
        </div>

        {/* 一键新建分身按钮 */}
        <Button
          size="sm"
          variant="primary"
          onClick={() => props.onCreateNewInstance(props.app.packageName)}
        >
          + 增加分身
        </Button>
      </div>

      {/* ── 已激活分身实例列表 ──────────────────────────────────── */}
      <Show when={props.app.instances.length > 0}>
        <div class="mt-3 pt-3 border-t border-gray-100 flex flex-col gap-2">
          <For keyed={false} each={props.app.instances}>
            {(inst) => (
              <div class="flex items-center justify-between bg-[rgba(249,250,251,0.85)] rounded-lg px-3 py-2 text-xs">
                <div class="flex items-center gap-2">
                  <span class="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span class="font-medium text-gray-700">
                    分身实例 #{inst().userId}
                  </span>
                  <span class="text-gray-400 font-mono text-[10px]">
                    ({inst().instanceId})
                  </span>
                </div>

                <div class="flex items-center gap-1.5">
                  <Button
                    size="sm"
                    variant={inst().isRunning ? "ghost" : "outline"}
                    onClick={() => props.onLaunchInstance(props.app.packageName, inst().userId)}
                  >
                    {inst().isRunning ? "进入沙盒" : "启动"}
                  </Button>
                  <Show when={inst().isRunning && props.onStopInstance}>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => props.onStopInstance?.(props.app.packageName, inst().userId)}
                    >
                      终止
                    </Button>
                  </Show>
                </div>
              </div>
            )}
          </For>
        </div>
      </Show>
    </div>
  );
}
