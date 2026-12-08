import { Accessor, Show } from '../../utils/solidCompat';
import { Tooltip } from '../Tooltip';
import './mediaCoverView.css';

export type LayoutMode = 'grid' | 'list' | 'cube';

export interface LayoutSwitcherProps {
  layout: Accessor<LayoutMode> | LayoutMode;
  onChange: (mode: LayoutMode) => void;
  total?: number;
  compact?: boolean;
  hideLabel?: boolean;
  hideCount?: boolean;
  /** 是否开启 3D 立体魔方视听视图切换选项 (默认关闭，列表页默认专注于唱片墙与列表布局) */
  enableCube?: boolean;
}

export function LayoutSwitcher(props: LayoutSwitcherProps) {
  const currentLayout = () => typeof props.layout === 'function' ? props.layout() : props.layout;
  const countBadge = () => props.total !== undefined ? ` (${props.total})` : '';
  const isCubeEnabled = () => Boolean(props.enableCube);

  const renderGridBtn = () => (
    <button
      type="button"
      class={`fav-switch-btn ${currentLayout() === 'grid' ? 'active' : ''}`}
      onClick={() => props.onChange('grid')}
      aria-label={`唱片墙视图${countBadge()}`}
    >
      <span class="i-carbon-grid shrink-0 text-sm" />
      <Show when={!props.hideLabel}>
        <span class="btn-label-text hidden-on-mobile"> 唱片墙</span>
      </Show>
      <Show when={props.total !== undefined && !props.compact && !props.hideCount}>
        <span class="count-badge font-mono text-[11px] opacity-80 font-bold ml-1">
          {countBadge()}
        </span>
      </Show>
    </button>
  );

  const renderListBtn = () => (
    <button
      type="button"
      class={`fav-switch-btn ${currentLayout() === 'list' ? 'active' : ''}`}
      onClick={() => props.onChange('list')}
      aria-label="列表视图"
    >
      <span class="i-carbon-list shrink-0 text-sm" />
      <Show when={!props.hideLabel}>
        <span class="btn-label-text hidden-on-mobile"> 列表</span>
      </Show>
    </button>
  );

  const renderCubeBtn = () => (
    <button
      type="button"
      class={`fav-switch-btn ${currentLayout() === 'cube' ? 'active' : ''}`}
      onClick={() => props.onChange('cube')}
      aria-label="3D魔方视听"
    >
      <span class="i-carbon-cube shrink-0 text-sm" />
      <Show when={!props.hideLabel}>
        <span class="btn-label-text hidden-on-mobile"> 3D魔方</span>
      </Show>
    </button>
  );

  return (
    <div class={`fav-layout-switcher ${props.compact ? 'compact' : ''} ${props.hideLabel ? 'hide-label' : ''}`}>
      <Show when={!props.compact} fallback={renderGridBtn()}>
        <Tooltip content={`唱片墙视图${countBadge()}`} placement="bottom">
          {renderGridBtn()}
        </Tooltip>
      </Show>

      <Show when={!props.compact} fallback={renderListBtn()}>
        <Tooltip content="列表视图" placement="bottom">
          {renderListBtn()}
        </Tooltip>
      </Show>

      <Show when={isCubeEnabled()}>
        <Show when={!props.compact} fallback={renderCubeBtn()}>
          <Tooltip content="3D立体魔方视听" placement="bottom">
            {renderCubeBtn()}
          </Tooltip>
        </Show>
      </Show>
    </div>
  );
}
