/**
 * i18n 兼容性支持
 * 提供旧版 @sa/ui 中导出的翻译对象和合并工具，防止老旧产品编译报错。
 */

export function merge(local: Record<string, string>, common: Record<string, string> | undefined) {
  return { ...common, ...local }
}

export const commonZh: Record<string, string> = {
  'common.save': '保存',
  'common.cancel': '取消',
  'common.confirm': '确认',
  'common.delete': '删除',
  'common.edit': '编辑',
  'common.add': '添加',
  'common.search': '搜索',
  'common.loading': '加载中...',
  'common.success': '操作成功',
  'common.error': '操作失败',
  'common.retry': '重试',
  'common.back': '返回',
  'common.next': '下一步',
  'common.prev': '上一步',
  'common.done': '完成',
  'common.yes': '是',
  'common.no': '否',
  'common.ok': '确定',
  'common.close': '关闭',
  'common.copy': '复制',
  'common.paste': '粘贴',
  'common.cut': '剪切',
  'common.selectAll': '全选',
  'common.refresh': '刷新',
  'common.more': '更多',
}
