import { Injectable, computed, inject } from '@angular/core';
import { StickiesService } from '../stickies/stickies.service';
import {
  HANGING_STICKY_WIDTH,
  HANGING_STICKY_HEIGHT,
} from '../../models/hanging-sticky';

export type HangingStickyView = {
  id: string;
  content: string;
  color: string;
  lineIndex: number;
  positionAlongLine: number;
  width: number;
  height: number;
  createdAt: number;
  updatedAt: number;
};

@Injectable({ providedIn: 'root' })
export class HangingStickiesService {
  private stickiesService = inject(StickiesService);

  stickies = computed(() => {
    const list = this.stickiesService.stickies();
    return list.map((s) => ({
      id: s.id,
      content: s.content,
      color: s.color,
      lineIndex: s.lineIndex ?? 0,
      positionAlongLine: s.positionAlongLine ?? s.x,
      width: HANGING_STICKY_WIDTH,
      height: HANGING_STICKY_HEIGHT,
      createdAt: s.createdAt,
      updatedAt: s.updatedAt,
    }));
  });

  canAddSticky = (): boolean => this.stickiesService.canAddSticky();

  addSticky(lineIndex: number, boardWidth?: number): void {
    this.stickiesService.addHangingSticky(lineIndex, boardWidth);
  }

  moveSticky(
    id: string,
    lineIndex: number,
    positionAlongLine: number,
    boardWidth?: number
  ): void {
    this.stickiesService.moveHangingSticky(id, lineIndex, positionAlongLine, boardWidth);
  }

  updateSticky(id: string, updates: Partial<{ content: string }>): void {
    this.stickiesService.updateSticky(id, updates);
  }

  deleteSticky(id: string): void {
    this.stickiesService.deleteSticky(id);
  }

  normalizeStickies(boardWidth: number): void {
    this.stickiesService.normalizeHangingStickies(boardWidth);
  }

  eraseAll(): void {
    this.stickiesService.eraseAll();
  }
}
