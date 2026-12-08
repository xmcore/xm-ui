/**
 * BenchmarkComparePanel — 性能基准对比业务组件
 * 由 MetricSpotlightCard + BenchmarkBarItem + Card + Table 组装而成
 */
import { For, Show, type Component } from '@xmcore/qore';
import { Card } from '../Card';
import { Tag } from '../Tag';
import { Table } from '../Table';
import { MetricSpotlightCard, type MetricSpotlightCardProps } from './MetricSpotlightCard';
import { BenchmarkBarItem } from './BenchmarkBarItem';

export interface BenchmarkDatasetRow {
  id: string;
  target: string;
  files: string;
  classesAndIcons: string;
  beforeTimeMs: number;
  afterTimeMs: number;
  beforeTimeText: string;
  afterTimeText: string;
  speedupBadge: string;
  beforeBytes: number;
  afterBytes: number;
  beforeSizeText: string;
  afterSizeText: string;
  sizeBadge: string;
}

export interface BenchmarkComparePanelProps {
  /** 面板标题 */
  title: string;
  /** 副标题说明（如测试环境口径） */
  subtitle?: string;
  /** 顶部微标 */
  badgeText?: string;
  /** 顶部核心指标聚光灯列表 */
  spotlights: MetricSpotlightCardProps[];
  /** 基准数据集行 */
  rows: BenchmarkDatasetRow[];
}

export const BenchmarkComparePanel: Component<BenchmarkComparePanelProps> = (props) => {
  return (
    <div class="flex flex-col gap-6">
      <div class="flex flex-col gap-2">
        <Show when={props.badgeText}>
          <div>
            <Tag type="brand" size="sm">{props.badgeText}</Tag>
          </div>
        </Show>
        <h2 class="text-xl sm:text-2xl font-bold text-[var(--text-primary)] tracking-tight">
          {props.title}
        </h2>
        <Show when={props.subtitle}>
          <p class="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
            {props.subtitle}
          </p>
        </Show>
      </div>

      {/* 1. 核心指标聚光灯矩阵 */}
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <For each={props.spotlights} keyed={false}>
          {(item) => (
            <MetricSpotlightCard
              label={item().label}
              value={item().value}
              unit={item().unit}
              badge={item().badge}
              caption={item().caption}
              icon={item().icon}
            />
          )}
        </For>
      </div>

      {/* 2. 双轨可视化对比（耗时 & 体积） */}
      <Card>
        <div class="flex flex-col gap-4">
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <span class="text-sm font-bold text-[var(--text-primary)]">
              实测量级跃迁可视化（Before vs After）
            </span>
            <span class="text-[11px] text-[var(--text-muted)]">
              单进程 AST 扫描 + 跨文件全局去重
            </span>
          </div>
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <For each={props.rows} keyed={false}>
              {(row) => (
                <>
                  <BenchmarkBarItem
                    title={row().target}
                    dimension="编译耗时"
                    beforeValue={row().beforeTimeMs}
                    afterValue={row().afterTimeMs}
                    beforeLabel={row().beforeTimeText}
                    afterLabel={row().afterTimeText}
                    deltaBadge={row().speedupBadge}
                  />
                  <BenchmarkBarItem
                    title={row().target}
                    dimension="CSS 产物体积"
                    beforeValue={row().beforeBytes}
                    afterValue={row().afterBytes}
                    beforeLabel={row().beforeSizeText}
                    afterLabel={row().afterSizeText}
                    deltaBadge={row().sizeBadge}
                  />
                </>
              )}
            </For>
          </div>
        </div>
      </Card>

      {/* 3. 完整基准明细表 */}
      <Card>
        <div class="flex flex-col gap-3">
          <span class="text-sm font-bold text-[var(--text-primary)]">全维度实测对照表</span>
          <Table
            size="sm"
            columns={[
              { title: '目标目录', dataIndex: 'target' },
              { title: '扫描文件数', dataIndex: 'files' },
              { title: '提取类名 / 图标', dataIndex: 'classesAndIcons' },
              { title: '优化前耗时', dataIndex: 'beforeTimeText' },
              { title: '优化后耗时', dataIndex: 'afterTimeText' },
              { title: '优化前体积', dataIndex: 'beforeSizeText' },
              { title: '去重后体积', dataIndex: 'afterSizeText' },
            ]}
            dataSource={props.rows.map((r) => ({
              id: r.id,
              target: r.target,
              files: r.files,
              classesAndIcons: r.classesAndIcons,
              beforeTimeText: r.beforeTimeText,
              afterTimeText: `${r.afterTimeText} (${r.speedupBadge})`,
              beforeSizeText: r.beforeSizeText,
              afterSizeText: `${r.afterSizeText} (${r.sizeBadge})`,
            }))}
          />
        </div>
      </Card>
    </div>
  );
};
