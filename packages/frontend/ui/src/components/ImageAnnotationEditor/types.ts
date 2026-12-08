/**
 * types.ts — ImageAnnotationEditor 通用图片标注与批注编辑器类型契约
 * 遵循 docs/guides/page-modular.md 单文件 ≤ 300 行规范。
 */

export type AnnotationToolType =
  | 'select'   // 选择与移动
  | 'pen'      // 自由画笔
  | 'rect'     // 矩形红框
  | 'ellipse'  // 椭圆/圆圈标注
  | 'arrow'    // 指示箭头
  | 'text'     // 文字批注
  | 'mosaic'   // 局部马赛克打码
  | 'crop';    // 裁剪视口

export interface AnnotationPoint {
  x: number;
  y: number;
}

export interface AnnotationItem {
  id: string;
  type: AnnotationToolType;
  color: string;
  lineWidth: number;
  points?: AnnotationPoint[];
  rect?: { x: number; y: number; w: number; h: number };
  text?: string;
}

export interface ImageAnnotationEditorProps {
  /** 待标注的图片 URL 或 Base64 DataURL */
  src: string;
  /** 文件名（用于默认导出名称） */
  filename?: string;
  /** 保存完成回调 */
  onSave?: (dataUrl: string) => void | Promise<void>;
  /** 取消或关闭回调 */
  onCancel?: () => void;
  /** 外部样式扩展类名 */
  class?: string;
  /** 是否只读展示 */
  readonly?: boolean;
}
