import { Injectable, signal, computed, effect } from '@angular/core';
import { Sticky } from '../../models/sticky';
import { STICKY_COLORS } from '../theme/brand-colors';

const STORAGE_KEY = 'stixa-stickies';
export const TTL_MS = 24 * 60 * 60 * 1000;
const BOARD_MARGIN = 24;
const BOARD_INNER_PADDING = 12;
const STICKY_GAP = 12; // Minimum gap between stickies so they don't look merged

function randomColor(): string {
  return STICKY_COLORS[Math.floor(Math.random() * STICKY_COLORS.length)];
}

export function getBoardBounds(): { width: number; height: number } {
  const w = window.innerWidth - BOARD_MARGIN * 2;
  const h = window.innerHeight - BOARD_MARGIN * 2;
  return { width: w, height: h };
}

export function clampPositionToBoard(
  x: number,
  y: number,
  width: number,
  height: number
): { x: number; y: number } {
  const { width: boardW, height: boardH } = getBoardBounds();
  const maxX = boardW - width - BOARD_INNER_PADDING;
  const maxY = boardH - height - BOARD_INNER_PADDING;
  const minX = BOARD_INNER_PADDING;
  const minY = BOARD_INNER_PADDING;
  return {
    x: Math.max(minX, Math.min(maxX, x)),
    y: Math.max(minY, Math.min(maxY, y)),
  };
}

type Rect = { x: number; y: number; width: number; height: number };

function getOverlap(a: Rect, b: Rect): { x: number; y: number } {
  const overlapX = Math.max(
    0,
    Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x)
  );
  const overlapY = Math.max(
    0,
    Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y)
  );
  return { x: overlapX, y: overlapY };
}

function resolveOverlaps(
  dropped: Rect & { id: string },
  others: Sticky[],
  maxIterations = 12
): Map<string, { x: number; y: number }> {
  const positions = new Map<string, { x: number; y: number }>();
  others.forEach((s) => positions.set(s.id, { x: s.x, y: s.y }));

  const getRect = (s: Sticky, pos: { x: number; y: number }): Rect => ({
    x: pos.x,
    y: pos.y,
    width: s.width,
    height: s.height,
  });

  for (let iter = 0; iter < maxIterations; iter++) {
    let anyOverlap = false;

    for (const s of others) {
      const pos = positions.get(s.id)!;
      const rect = getRect(s, pos);

      // Find overlap: first with dropped, then with other movables (cascading)
      let overlap = getOverlap(dropped, rect);
      let otherRect: Rect = dropped;

      if (overlap.x === 0 || overlap.y === 0) {
        for (const o of others) {
          if (o.id === s.id) continue;
          const oPos = positions.get(o.id)!;
          const oRect = getRect(o, oPos);
          overlap = getOverlap(oRect, rect);
          if (overlap.x > 0 && overlap.y > 0) {
            otherRect = oRect;
            break;
          }
        }
      }

      if (overlap.x > 0 && overlap.y > 0) {
        const pushX = overlap.x + STICKY_GAP;
        const pushY = overlap.y + STICKY_GAP;
        const fromCx = otherRect.x + otherRect.width / 2;
        const fromCy = otherRect.y + otherRect.height / 2;
        const toCx = pos.x + s.width / 2;
        const toCy = pos.y + s.height / 2;
        const dx = toCx >= fromCx ? pushX : -pushX;
        const dy = toCy >= fromCy ? pushY : -pushY;
        const newPos = clampPositionToBoard(pos.x + dx, pos.y + dy, s.width, s.height);
        positions.set(s.id, newPos);
        anyOverlap = true;
      }
    }

    if (!anyOverlap) break;
  }

  return positions;
}

function resolveAllOverlaps(stickies: Sticky[], maxIterations = 15): Sticky[] {
  if (stickies.length < 2) return stickies;
  const result = stickies.map((s) => ({ ...s }));
  for (let iter = 0; iter < maxIterations; iter++) {
    let anyChange = false;
    for (let i = 0; i < result.length; i++) {
      for (let j = i + 1; j < result.length; j++) {
        const a = result[i];
        const b = result[j];
        const aRect: Rect = { x: a.x, y: a.y, width: a.width, height: a.height };
        const bRect: Rect = { x: b.x, y: b.y, width: b.width, height: b.height };
        const overlap = getOverlap(aRect, bRect);
        if (overlap.x > 0 && overlap.y > 0) {
          const pushX = overlap.x + STICKY_GAP;
          const pushY = overlap.y + STICKY_GAP;
          const aCx = a.x + a.width / 2;
          const aCy = a.y + a.height / 2;
          const bCx = b.x + b.width / 2;
          const bCy = b.y + b.height / 2;
          const dx = bCx >= aCx ? pushX : -pushX;
          const dy = bCy >= aCy ? pushY : -pushY;
          const newPos = clampPositionToBoard(b.x + dx, b.y + dy, b.width, b.height);
          if (newPos.x !== b.x || newPos.y !== b.y) {
            result[j] = { ...b, x: newPos.x, y: newPos.y, updatedAt: Date.now() };
            anyChange = true;
          }
        }
      }
    }
    if (!anyChange) break;
  }
  return result;
}

function loadStickies(): Sticky[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Sticky[];
    const now = Date.now();
    const filtered = parsed.filter((s) => now - s.createdAt < TTL_MS);
    return resolveAllOverlaps(filtered);
  } catch {
    return [];
  }
}

function saveStickies(stickies: Sticky[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(stickies));
}

export interface AddStickyResult {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

@Injectable({ providedIn: 'root' })
export class StickiesService {
  private stickiesSignal = signal<Sticky[]>(loadStickies());

  stickies = this.stickiesSignal.asReadonly();

  earliestExpiry = computed(() => {
    const list = this.stickiesSignal();
    if (!list.length) return null;
    return Math.min(...list.map((s) => s.createdAt + TTL_MS));
  });

  constructor() {
    effect(() => {
      this.stickiesSignal();
      this.persist();
    });
  }

  private persist(): void {
    saveStickies(this.stickiesSignal());
  }

  addSticky(position?: { x: number; y: number }): AddStickyResult {
    const id = crypto.randomUUID();
    const now = Date.now();
    const width = 220;
    const height = 200;
    let x: number, y: number;
    if (position) {
      x = position.x;
      y = position.y;
    } else {
      x = 100 + Math.random() * 400;
      y = 100 + Math.random() * 200;
    }
    const clamped = clampPositionToBoard(x, y, width, height);

    this.stickiesSignal.update((prev) => {
      let next = prev;
      if (position) {
        next = prev.filter((s) => s.content.trim() !== '');
      }
      const newSticky: Sticky = {
        id,
        content: '',
        color: randomColor(),
        x: clamped.x,
        y: clamped.y,
        width,
        height,
        rotation: (Math.random() - 0.5) * 6,
        createdAt: now,
        updatedAt: now,
      };
      const withNew = [...next, newSticky];
      const dropped = {
        id,
        x: clamped.x,
        y: clamped.y,
        width,
        height,
      };
      const pushed = resolveOverlaps(dropped, next);
      const resolved = withNew.map((s) => {
        if (s.id === id) return s;
        const pos = pushed.get(s.id);
        if (pos && (pos.x !== s.x || pos.y !== s.y)) {
          return { ...s, x: pos.x, y: pos.y, updatedAt: now };
        }
        return s;
      });
      return resolved;
    });
    this.persist();
    return { id, x: clamped.x, y: clamped.y, width, height };
  }

  dropSticky(id: string, x: number, y: number, width: number, height: number): void {
    const clamped = clampPositionToBoard(x, y, width, height);
    const dropped = { id, ...clamped, width, height };

    this.stickiesSignal.update((prev) => {
      const others = prev.filter((s) => s.id !== id);
      const pushedPositions = resolveOverlaps(dropped, others);

      return prev.map((s) => {
        if (s.id === id) {
          return { ...s, x: clamped.x, y: clamped.y, updatedAt: Date.now() };
        }
        const newPos = pushedPositions.get(s.id);
        if (newPos && (newPos.x !== s.x || newPos.y !== s.y)) {
          return { ...s, x: newPos.x, y: newPos.y, updatedAt: Date.now() };
        }
        return s;
      });
    });
    this.persist();
  }

  updateSticky(id: string, updates: Partial<Sticky>): void {
    this.stickiesSignal.update((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...updates, updatedAt: Date.now() } : s))
    );
    this.persist();
  }

  deleteSticky(id: string): void {
    this.stickiesSignal.update((prev) => prev.filter((s) => s.id !== id));
    this.persist();
  }

  eraseAll(): void {
    this.stickiesSignal.set([]);
    this.persist();
  }
}
