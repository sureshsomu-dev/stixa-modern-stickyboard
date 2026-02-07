export interface HangingSticky {
  id: string;
  content: string;
  color: string;
  /** Which line (0 or 1) the sticky hangs from */
  lineIndex: number;
  /** Position along the line (pixels from left) */
  positionAlongLine: number;
  width: number;
  height: number;
  createdAt: number;
  updatedAt: number;
}

export const HANGING_STICKY_WIDTH = 200;
export const HANGING_STICKY_HEIGHT = 180;
export const HANGING_LINE_GAP = 60; // Gap between stickies on same line
