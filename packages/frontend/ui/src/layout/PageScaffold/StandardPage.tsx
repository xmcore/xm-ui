import { Show, createSignal, type JSX } from '../../utils/solidCompat';
import { BackTop } from '../../components/BackTop';
import { Empty } from '../../components/Empty';
import { InlineLoading } from '../../components/InlineLoading';
import { PageScaffold, usePageScaffold } from './PageScaffold';
import { StandardHeader, type StandardHeaderConfig } from './StandardHeader';
import { StandardFooter, type StandardFooterConfig } from './StandardFooter';

export interface StandardPageEmptyConfig {
  description?: string;
  icon?: string;
}

export interface StandardPageProps {
  /** 标准头部配置（false 或省略表示不展示头部） */
  header?: StandardHeaderConfig | false;
  /** 标准底部配置（支持传 StandardFooterConfig 对象或自定义 JSX） */
  footer?: StandardFooterConfig | JSX.Element;
  /** 全局加载态 */
  loading?: boolean;
  /** 加载提示文案 */
  loadingText?: string;
  /** 空状态配置（true 或对象时展示标准 Empty 占位） */
  empty?: boolean | StandardPageEmptyConfig;
  /** 是否在内容区右下角显示回到顶部按钮（默认 false） */
  showBackTop?: boolean;
  /** 是否开启中间 Body 独立滚动（默认 true） */
  scrollable?: boolean;
  /** 是否在软键盘弹出时自动收起底部栏（默认 true） */
  hideFooterOnKeyboard?: boolean;
  /** Body 附加样式类名 */
  bodyClass?: string;
  /** Body 滚动回调 */
  onBodyScroll?: (scrollTop: number, el: HTMLElement) => void;
  /** 根容器附加样式类名 */
  class?: string;
  /** 页面主体内容 */
  children?: JSX.Element;
}

function isStandardFooterConfig(val: unknown): val is StandardFooterConfig {
  return Boolean(
    val &&
      typeof val === 'object' &&
      ('tabs' in val || 'actions' in val || 'capsule' in val || 'extra' in val),
  );
}

/**
 * StandardPage — 全生态统一标准页面总装组件
 *
 * 由「PageScaffold 三段式骨架 + StandardHeader 四态头部 + StandardFooter 标准底部」组合而成，
 * 自动感知外层壳嵌套避免重复刘海安全区，内置加载态、空态与回到顶部联动。
 */
export function StandardPage(props: StandardPageProps) {
  const outerScaffold = usePageScaffold();
  const [scrollEl, setScrollEl] = createSignal<HTMLElement | null>(null);

  const headerConfig = (): StandardHeaderConfig | undefined => {
    if (!props.header) return undefined;
    const raw = props.header;
    const isBleed = raw.backdrop?.mode === 'bleed-fade' || raw.variant === 'hero';
    // 若已处于外层 PageScaffold 中且非刘海穿透态，自动免除顶部安全区重复留白
    const autoSkipTop = raw.skipSafeTop ?? Boolean(outerScaffold && !isBleed);
    return {
      ...raw,
      skipSafeTop: autoSkipTop,
      backdrop: raw.backdrop ?? (raw.variant === 'hero' ? { mode: 'bleed-fade' } : undefined),
    };
  };

  const resolvedFooter = () => {
    const f = props.footer;
    if (!f) return undefined;
    if (isStandardFooterConfig(f)) {
      return <StandardFooter config={f} />;
    }
    return f;
  };

  const emptyCfg = (): StandardPageEmptyConfig | null => {
    if (!props.empty) return null;
    if (props.empty === true) return {};
    return props.empty;
  };

  return (
    <div class={`xm-standard-page h-full w-full min-h-0 relative ${props.class || ''}`}>
      <PageScaffold
        header={headerConfig()}
        footer={resolvedFooter()}
        scrollable={props.scrollable}
        hideFooterOnKeyboard={props.hideFooterOnKeyboard}
        bodyClass={props.bodyClass}
        bodyRef={(el) => setScrollEl(el)}
        onBodyScroll={props.onBodyScroll}
        renderHeader={(ctx) => (
          <StandardHeader
            config={headerConfig()!}
            insets={ctx.insets}
            isLandscape={ctx.isLandscape}
            scrollTop={ctx.scrollTop}
            isDarkTheme={ctx.isDarkTheme}
            resolvedBackdropImage={ctx.resolvedBackdropImage}
            onBackdropImageChange={ctx.onBackdropImageChange}
          />
        )}
      >
        <Show
          when={!props.loading}
          fallback={
            <div class="w-full py-16 flex items-center justify-center">
              <InlineLoading text={props.loadingText || '加载中...'} size="sm" />
            </div>
          }
        >
          <Show
            when={!emptyCfg()}
            fallback={
              <div class="w-full py-16 flex items-center justify-center">
                <Empty
                  description={emptyCfg()?.description || '暂无数据'}
                  icon={emptyCfg()?.icon}
                />
              </div>
            }
          >
            {props.children}
          </Show>
        </Show>
      </PageScaffold>

      <Show when={props.showBackTop && scrollEl()}>
        <BackTop glass={false} target={() => scrollEl()} />
      </Show>
    </div>
  );
}

export default StandardPage;
