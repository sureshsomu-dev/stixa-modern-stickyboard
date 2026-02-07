export interface Sticky {
  id: string;
  content: string;
  color: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  createdAt: number;
  updatedAt: number;
  /** Hanging view: which line (0 or 1) */
  lineIndex?: number;
  /** Hanging view: position along line (center, px) */
  positionAlongLine?: number;
}

export interface BoardBounds {
  left: number;
  top: number;
  width: number;
  height: number;
}

export const STICKY_MIN_HEIGHT = 120;
export const STICKY_MAX_HEIGHT = 400;
export const STICKY_DEFAULT_WIDTH = 220;
