import {
  Show,
  createContext,
  createMemo,
  createSignal,
  onSettled,
  useContext,
  type JSX,
} from '../../utils/solidCompat';
import { HeaderBackdropLayer } from './HeaderBackdropPicker';
import { PageScaffoldHeader, useResolvedBackdropImage } from './PageScaffoldHeader';
import { detectMobileLandscape, measureSafeAreaInsets } from './safeAreaEngine';
import type {
  HeaderBackdropTheme,
  PageScaffoldProps,
  SafeAreaInsets,
  ScaffoldContextValue,
} from './types';

const PageScaffoldContext = createContext<ScaffoldContextValue>();

/** 读取当前 PageScaffold 实时安全区、底栏高度与滚动状态 */
export function usePageScaffold(): ScaffoldContextValue | undefined {
  return useContext(PageScaffoldContext);
}

export interface PageScaffoldBodyProps {
  scrollable?: boolean;
  class?: string;
  children?: JSX.Element;
  onScroll?: (scrollTop: number, el: HTMLElement) => void;
  bodyRef?: (el: HTMLElement) => void;
}

/**
 * PageScaffoldBody — 中间独立滚动内容区
 * 自动消费 --xm-scaffold-bottom-h 与左右安全区，确保不被底部菜单栏或横屏刘海遮挡
 */
export function PageScaffoldBody(props: PageScaffoldBodyProps) {
  const ctx = usePageScaffold();
  const scrollable = () => props.scrollable !== false;

  const insets = () => ctx?.insets() ?? { top: 0, bottom: 0, left: 0, right: 0 };
  const bottomPad = () => (ctx ? ctx.bottomBarHeight() : 0);

  return (
    <div
      ref={(el) => props.bodyRef?.(el)}
      onScroll={(e) => {
        const el = e.currentTarget;
        props.onScroll?.(el.scrollTop, el);
      }}
      class={[
        'xm-page-scaffold-body flex-1 min-h-0 min-w-0 relative z-10',
        scrollable()
          ? 'overflow-y-auto overflow-x-hidden overscroll-y-contain xm-scrollbar'
          : 'overflow-hidden flex flex-col',
        props.class || '',
      ]}
      style={{
        'padding-left': insets().left > 0 ? `${insets().left}px` : undefined,
        'padding-right': insets().right > 0 ? `${insets().right}px` : undefined,
        'padding-bottom': bottomPad() > 0 ? `${bottomPad()}px` : undefined,
      }}
    >
      {props.children}
    </div>
  );
}

/**
 * PageScaffold — 全生态标准三段式自适应页面容器（PC 端与移动端通用）
 *
 * 彻底解决：
 * 1. 子容器写 h-full 导致移动端无法滑动的问题；
 * 2. 底部硬编码 56px 导致内容被底栏/胶囊/安全区遮挡的问题；
 * 3. sticky 导航滑到底部用力拉被挤出视口的问题；
 * 4. 手机旋转横屏、180° 倒放、软键盘弹出与刘海穿透渐隐背景边界。
 */
function PageScaffoldRoot(props: PageScaffoldProps) {
  const [insets, setInsets] = createSignal<SafeAreaInsets>(measureSafeAreaInsets());
  const [isLandscape, setIsLandscape] = createSignal<boolean>(detectMobileLandscape());
  const [keyboardOpen, setKeyboardOpen] = createSignal<boolean>(false);
  const [bottomBarHeight, setBottomBarHeight] = createSignal<number>(0);
  const [scrollTop, setScrollTop] = createSignal<number>(0);
  const [backdropTheme, setBackdropTheme] = createSignal<HeaderBackdropTheme>('light');

  let footerWrapRef: HTMLDivElement | undefined;
  let baselineHeight = typeof window !== 'undefined' ? window.innerHeight : 0;

  const refreshMetrics = () => {
    setInsets(measureSafeAreaInsets());
    setIsLandscape(detectMobileLandscape());
  };

  const measureFooter = () => {
    if (!footerWrapRef || !props.footer) {
      setBottomBarHeight(0);
      return;
    }
    if (keyboardOpen() && props.hideFooterOnKeyboard !== false) {
      setBottomBarHeight(0);
      return;
    }
    // 兼容内部 fixed={true} 的 MobileTabBar（外层 wrapper 高度可能为 0）
    let h = footerWrapRef.offsetHeight;
    if (h <= 0 && footerWrapRef.firstElementChild) {
      h = Math.round(footerWrapRef.firstElementChild.getBoundingClientRect().height);
    }
    setBottomBarHeight(h);
  };

  onSettled(() => {
    refreshMetrics();
    measureFooter();

    const timers = [
      window.setTimeout(refreshMetrics, 120),
      window.setTimeout(refreshMetrics, 280),
    ];

    const onResize = () => {
      refreshMetrics();
      if (window.innerHeight > baselineHeight) {
        baselineHeight = window.innerHeight;
      }
      measureFooter();
    };

    const onOrientation = () => {
      refreshMetrics();
      window.setTimeout(refreshMetrics, 150);
      window.setTimeout(refreshMetrics, 320);
    };

    const vv = window.visualViewport;
    const onViewportResize = () => {
      if (!vv) return;
      const diff = window.innerHeight - vv.height;
      const activeTag = document.activeElement?.tagName?.toLowerCase();
      const isInputFocused = activeTag === 'input' || activeTag === 'textarea';
      const nextKb = diff > 130 && isInputFocused;
      setKeyboardOpen(nextKb);
      measureFooter();
    };

    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('orientationchange', onOrientation, { passive: true });
    vv?.addEventListener('resize', onViewportResize);

    let ro: ResizeObserver | undefined;
    if (typeof ResizeObserver !== 'undefined' && footerWrapRef) {
      ro = new ResizeObserver(() => measureFooter());
      ro.observe(footerWrapRef);
      if (footerWrapRef.firstElementChild) {
        ro.observe(footerWrapRef.firstElementChild);
      }
    }

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onOrientation);
      vv?.removeEventListener('resize', onViewportResize);
      ro?.disconnect();
    };
  });

  const { resolvedImage, updateImage } = useResolvedBackdropImage(() => props.header);

  const resolvedBackdropConfig = createMemo(() => {
    const cfg = props.header?.backdrop;
    if (!cfg) return undefined;
    return { ...cfg, imageUrl: resolvedImage() };
  });

  const ctxValue: ScaffoldContextValue = {
    insets,
    bottomBarHeight,
    keyboardOpen,
    isLandscape,
    scrollTop,
    backdropTheme,
    setBackdropTheme,
  };

  const hideFooter = () => keyboardOpen() && props.hideFooterOnKeyboard !== false;

  return (
    <PageScaffoldContext.Provider value={ctxValue}>
      <div
        class={`xm-page-scaffold h-full w-full min-h-0 flex flex-col overflow-hidden relative bg-[#f9fafb] ${props.class || ''}`}
        style={{
          '--xm-sa-top': `${insets().top}px`,
          '--xm-sa-bottom': `${insets().bottom}px`,
          '--xm-sa-left': `${insets().left}px`,
          '--xm-sa-right': `${insets().right}px`,
          '--xm-scaffold-bottom-h': `${bottomBarHeight()}px`,
        }}
      >
        {/* 穿透刘海至头像区的渐隐背景层 */}
        <Show when={props.header && !props.header.hidden && resolvedBackdropConfig()}>
          <HeaderBackdropLayer
            config={resolvedBackdropConfig()}
            safeTop={insets().top}
            scrollTop={scrollTop()}
            onThemeChange={setBackdropTheme}
          />
        </Show>

        {/* 独立于滚动流的固定头部 */}
        <Show when={props.header && !props.header.hidden}>
          <Show
            when={props.renderHeader}
            fallback={
              <PageScaffoldHeader
                config={props.header!}
                insets={insets()}
                isLandscape={isLandscape()}
                scrollTop={scrollTop()}
                isDarkTheme={backdropTheme() === 'dark'}
                resolvedBackdropImage={resolvedImage()}
                onBackdropImageChange={updateImage}
              />
            }
          >
            {(renderFn) =>
              renderFn()({
                insets: insets(),
                isLandscape: isLandscape(),
                scrollTop: scrollTop(),
                isDarkTheme: backdropTheme() === 'dark',
                resolvedBackdropImage: resolvedImage(),
                onBackdropImageChange: updateImage,
              })
            }
          </Show>
        </Show>

        {/* 中间独立滚动内容区 */}
        <PageScaffoldBody
          scrollable={props.scrollable}
          class={props.bodyClass}
          bodyRef={props.bodyRef}
          onScroll={(st, el) => {
            setScrollTop(st);
            props.onBodyScroll?.(st, el);
          }}
        >
          {props.children}
        </PageScaffoldBody>

        {/* 底部固定栏容器（自动测量高度，软键盘弹出时自动收起） */}
        <Show when={props.footer}>
          <div
            ref={footerWrapRef}
            class={[
              'xm-page-scaffold-footer shrink-0 w-full relative z-30 transition-transform duration-150',
              { 'hidden': hideFooter() },
            ]}
            style={{
              'padding-left': insets().left > 0 ? `${insets().left}px` : undefined,
              'padding-right': insets().right > 0 ? `${insets().right}px` : undefined,
            }}
          >
            {props.footer}
          </div>
        </Show>
      </div>
    </PageScaffoldContext.Provider>
  );
}

export const PageScaffold = Object.assign(PageScaffoldRoot, {
  Header: PageScaffoldHeader,
  Body: PageScaffoldBody,
});

export default PageScaffold;
