export interface RelationNode {
  id: string;
  label: string;
  val?: number;
}

export interface RelationLink {
  source: string;
  target: string;
  label?: string;
}

export interface XmRelationProps {
  nodes: RelationNode[];
  links: RelationLink[];
  width?: number;
  height?: number;
  class?: string;
}

export interface PhysicsNode {
  id: string;
  label: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  isDragging: boolean;
}
