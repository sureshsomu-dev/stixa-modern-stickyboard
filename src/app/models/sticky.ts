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
