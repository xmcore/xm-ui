import { Component, JSX, Show } from '../utils/solidCompat';
export interface ArticleProps {
  children?: JSX.Element;
  class?: string;
  /**
   * 是否带有名片/作者信息或时间头部的预留样式
   */
  header?: JSX.Element;
}

/**
 * ProTypography / Article 排版组件
 * 提供对 h1~h6, p, ul, ol, li, code, img, table 等元素的标准的、优雅的书卷级排版样式
 * 用于渲染长文档内容、说明书、用户手册等
 */
export const XmArticle: Component<ArticleProps> = (props) => {
  return (
    <article
      class={`xm-article max-w-4xl max-w-[800px] prose prose-slate prose-headings:font-semibold prose-headings:tracking-tight prose-headings:text-foreground prose-a:text-[var(--brand)] prose-a:no-underline hover:prose-a:underline prose-p:leading-7 prose-p:text-muted-foreground prose-p:mb-6 prose-img:rounded-md prose-img:border prose-img:border-border prose-img:shadow-sm prose-blockquote:border-l-brand prose-blockquote:bg-[var(--brand-5)] prose-blockquote:py-2 prose-blockquote:px-4 prose-blockquote:rounded-r-md prose-blockquote:text-foreground prose-code:text-[var(--brand)] prose-code:bg-[var(--brand-10)] prose-code:px-1 prose-code:rounded prose-pre:bg-muted prose-pre:text-muted-foreground prose-pre:border prose-pre:border-border prose-ul:list-disc prose-ul:ml-6 prose-ul:text-muted-foreground prose-ol:list-decimal prose-ol:ml-6 prose-ol:text-muted-foreground prose-hr:border-border ${props.class || ''}`}
    >
      <Show when={props.header}>
        <header class="mb-8">{props.header}</header>
      </Show>
      {props.children}
    </article>
  );
};
