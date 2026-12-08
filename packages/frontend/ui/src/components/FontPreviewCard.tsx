/**
 * FontPreviewCard — 全生态通用字体预览与版权状态卡片
 * 支持动态 fontFamily / @font-face 注入、自定义预览文案与字号、版权红绿灯标签、激活/购买操作。
 */
import { createEffect, createSignal, Show } from '../utils/solidCompat';
import { Card } from './Card';
import { Button } from './Button';
import { Switch } from './Switch';
import { Tag } from './Tag';

export type FontLicenseRisk = 'free_commercial' | 'personal_only' | 'commercial_required';

export interface FontPreviewCardProps {
  name: string;
  family: string;
  /** 可选远程/本地字体文件 URL，传入后自动注册 @font-face */
  fontUrl?: string;
  format?: string;
  weight?: string;
  glyphCount?: number;
  licenseRisk?: FontLicenseRisk;
  licenseDetail?: string;
  previewText?: string;
  fontSize?: number;
  price?: number;
  salesCount?: number;
  isActive?: boolean;
  actionLabel?: string;
  onAction?: () => void;
  onToggleActive?: () => void;
  class?: string;
}

const RISK_META: Record<FontLicenseRisk, { label: string; type: 'brand' | 'warning' | 'danger' }> = {
  free_commercial: { label: '免费商用', type: 'brand' },
  personal_only: { label: '核实授权', type: 'warning' },
  commercial_required: { label: '商用需授权', type: 'danger' },
};

export function FontPreviewCard(props: FontPreviewCardProps) {
  const [loadedFamily, setLoadedFamily] = createSignal('');

  createEffect(
    () => ({ url: props.fontUrl, family: props.family }),
    (target) => {
      if (!target.url || typeof FontFace === 'undefined') {
        setLoadedFamily(target.family);
        return;
      }
      let cancelled = false;
      const faceName = `xm_preview_${target.family.replace(/[^a-zA-Z0-9_-]/g, '_')}`;
      const face = new FontFace(faceName, `url(${target.url})`);
      face
        .load()
        .then((loaded) => {
          if (!cancelled && typeof document !== 'undefined') {
            (document.fonts as any).add(loaded);
            setLoadedFamily(faceName);
          }
        })
        .catch(() => {
          if (!cancelled) setLoadedFamily(target.family);
        });
      return () => {
        cancelled = true;
      };
    }
  );

  const riskMeta = () => RISK_META[props.licenseRisk ?? 'personal_only'];
  const sample = () => props.previewText || '字极工坊 · 永和九年岁在癸丑 ABC 123';
  const sizePx = () => Math.min(Math.max(props.fontSize ?? 24, 14), 64);

  return (
    <Card class={['p-4 flex flex-col justify-between gap-3 border-gray-200', props.class]}>
      <div class="space-y-2.5">
        <div class="flex items-start justify-between gap-2">
          <div class="min-w-0">
            <div class="text-sm font-bold text-gray-900 truncate">{props.name}</div>
            <div class="text-[11px] text-gray-400 font-mono truncate">
              {props.family}
              <Show when={props.format}> · {props.format}</Show>
              <Show when={props.weight}> · {props.weight}</Show>
            </div>
          </div>
          <Show when={props.licenseRisk}>
            <Tag size="sm" type={riskMeta().type} class="shrink-0">
              {riskMeta().label}
            </Tag>
          </Show>
        </div>

        <div
          class="min-h-[76px] p-3 rounded-xl bg-[#f9fafb] border border-gray-100 text-gray-800 break-all leading-relaxed flex items-center"
          style={{
            'font-family': `'${loadedFamily() || props.family}', system-ui, sans-serif`,
            'font-size': `${sizePx()}px`,
          }}
        >
          {sample()}
        </div>

        <Show when={props.licenseDetail}>
          <div class="text-[11px] text-gray-500 truncate" title={props.licenseDetail}>
            {props.licenseDetail}
          </div>
        </Show>
      </div>

      <div class="flex items-center justify-between gap-2 pt-2 border-t border-gray-100">
        <div class="text-[11px] text-gray-500 flex items-center gap-2">
          <Show when={props.glyphCount !== undefined && props.glyphCount > 0}>
            <span>{props.glyphCount} 字形</span>
          </Show>
          <Show when={props.price !== undefined}>
            <span class="font-bold text-[var(--brand)]">
              {props.price === 0 ? '免费' : `¥${props.price!.toFixed(2)}`}
            </span>
          </Show>
          <Show when={props.salesCount !== undefined}>
            <span>{props.salesCount} 次授权</span>
          </Show>
        </div>

        <div class="flex items-center gap-2.5 shrink-0">
          <Show when={props.onToggleActive}>
            <Switch
              size="sm"
              checked={Boolean(props.isActive)}
              label={props.isActive ? '已激活' : '未激活'}
              onChange={() => props.onToggleActive?.()}
            />
          </Show>
          <Show when={props.onAction}>
            <Button size="sm" variant="primary" onClick={() => props.onAction?.()}>
              {props.actionLabel || '使用'}
            </Button>
          </Show>
        </div>
      </div>
    </Card>
  );
}
