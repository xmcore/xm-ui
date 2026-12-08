/**
 * @file WhiteboardTypes.ts
 * @description 星码行空通用手绘白板零件数据模型与接口契约
 */

export type WhiteboardTool =
  | 'select'
  | 'hand'
  | 'rectangle'
  | 'diamond'
  | 'ellipse'
  | 'arrow'
  | 'line'
  | 'freedraw'
  | 'text'
  | 'eraser';

export type FillStyle = 'none' | 'solid' | 'hachure';

export interface Point {
  x: number;
  y: number;
}

export interface WhiteboardElement {
  id: string;
  type: 'rectangle' | 'diamond' | 'ellipse' | 'arrow' | 'line' | 'freedraw' | 'text';
  x: number;
  y: number;
  width: number;
  height: number;
  strokeColor: string;
  fillColor: string;
  fillStyle: FillStyle;
  strokeWidth: number;
  roughness: number; // 0: 平滑, 1: 均衡手绘, 2: 狂草手绘
  opacity: number;
  points?: Point[]; // 自由画笔轨迹
  text?: string;
  fontSize?: number;
  seed: number;
}

export interface WhiteboardViewport {
  zoom: number;
  scrollX: number;
  scrollY: number;
}
