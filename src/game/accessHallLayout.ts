export type WallFacing = 'down' | 'left' | 'right' | 'up';

export interface RectBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface WallSlot {
  x: number;
  y: number;
  facing: WallFacing;
}

export interface FixedHallSlot {
  x: number;
  y: number;
  width: number;
  height: number;
  interactX: number;
  interactY: number;
}

// Keep existing door placement & stop point untouched
export const ACCESS_HALL_DOOR_POS = { x: 320, y: 58 };
export const ACCESS_HALL_DOOR_STOP = { x: 320, y: 116 };
export const ACCESS_HALL_PLAYER_START = { x: 320, y: 236 };

// Walkable tiled floor rects (640x360)
const WALKABLE_RECTS: RectBox[] = [
  { x: 112, y: 120, width: 468, height: 158 }, // main hall floor
  { x: 280, y: 86, width: 80, height: 48 },     // front door alcove approach
];

// Solid blockers (reception desk + bottom entrance cutout void)
const SOLID_RECTS: RectBox[] = [
  { x: 125, y: 256, width: 150, height: 42 },  // lower-left built-in desk
  { x: 268, y: 268, width: 104, height: 92 },  // bottom cutout + lip shield
];

// ============================================================================
// LEVEL 1 FIXED HITBOXES (exact coordinates preserved — DO NOT MOVE x/y/w/h)
// ============================================================================
export const ACCESS_HALL_PUZZLE_SLOTS: FixedHallSlot[] = [
  // Puzzle 1: upper-left console / Terminal 1
  { x: 110, y: 120, width: 78, height: 34, interactX: 138, interactY: 158 },
  // Puzzle 2: lower-left computer/desk
  { x: 135, y: 260, width: 64, height: 36, interactX: 150, interactY: 228 },
  // Puzzle 3: right-side badge reader / terminal
  { x: 548, y: 140, width: 58, height: 38, interactX: 508, interactY: 162 },
];

// Story hitbox (bookshelves, replacing the old desk)
export const ACCESS_HALL_BOOKSHELF_SLOT: FixedHallSlot = {
  x: 190,
  y: 109,
  width: 82,
  height: 34,
  interactX: 222,
  interactY: 158,
};

// Secret hitbox (upper-right)
export const ACCESS_HALL_SECRET_SLOT: FixedHallSlot = {
  x: 480,
  y: 100,
  width: 64,
  height: 28,
  interactX: 478,
  interactY: 156,
};

// Fallback wall/secret pools for non-fixed callers
export const ACCESS_HALL_WALL_SLOTS: WallSlot[] = [
  { x: 150, y: 118, facing: 'up' },
  { x: 225, y: 118, facing: 'up' },
  { x: 415, y: 118, facing: 'up' },
  { x: 505, y: 118, facing: 'up' },
  { x: 122, y: 165, facing: 'left' },
  { x: 122, y: 225, facing: 'left' },
  { x: 562, y: 160, facing: 'right' },
  { x: 562, y: 235, facing: 'right' },
];

export const SECRET_COMPUTER_SLOTS: WallSlot[] = [
  { x: 132, y: 126, facing: 'up' },
  { x: 534, y: 126, facing: 'up' },
  { x: 465, y: 256, facing: 'down' },
];

function pointInRect(x: number, y: number, r: RectBox, pad = 0): boolean {
  return (
    x >= r.x + pad &&
    x <= r.x + r.width - pad &&
    y >= r.y + pad &&
    y <= r.y + r.height - pad
  );
}

export function isWalkableAccessHall(x: number, y: number, radius = 12): boolean {
  // Prevent slipping into the bottom cutout from either lip
  if (x >= 268 && x <= 372 && y >= 258) return false;

  const rPad = y < 122 ? Math.min(radius, 8) : radius;
  const onFloor = WALKABLE_RECTS.some((r) => pointInRect(x, y, r, rPad * 0.5));
  if (!onFloor) return false;

  const hitsSolid = SOLID_RECTS.some(
    (r) =>
      x >= r.x - rPad &&
      x <= r.x + r.width + rPad &&
      y >= r.y - rPad &&
      y <= r.y + r.height + rPad
  );
  return !hitsSolid;
}

export function clampToAccessHall(x: number, y: number, radius = 12): { x: number; y: number } {
  if (isWalkableAccessHall(x, y, radius)) return { x, y };

  let bestX = ACCESS_HALL_PLAYER_START.x;
  let bestY = ACCESS_HALL_PLAYER_START.y;
  let bestDist = Infinity;

  for (const r of WALKABLE_RECTS) {
    for (let sx = r.x + radius; sx <= r.x + r.width - radius; sx += 12) {
      for (let sy = r.y + radius; sy <= r.y + r.height - radius; sy += 12) {
        if (!isWalkableAccessHall(sx, sy, radius)) continue;
        const d = Math.hypot(x - sx, y - sy);
        if (d < bestDist) {
          bestDist = d;
          bestX = sx;
          bestY = sy;
        }
      }
    }
  }

  return { x: bestX, y: bestY };
}

export function getSlotInteractPos(slot: FixedHallSlot): { x: number; y: number } {
  return clampToAccessHall(slot.interactX, slot.interactY);
}

export function getWallInteractPos(slot: WallSlot): { x: number; y: number } {
  const raw = (() => {
    switch (slot.facing) {
      case 'up':
        return { x: slot.x, y: slot.y + 26 };
      case 'down':
        return { x: slot.x, y: slot.y - 26 };
      case 'left':
        return { x: slot.x + 30, y: slot.y };
      case 'right':
        return { x: slot.x - 30, y: slot.y };
    }
  })();
  return clampToAccessHall(raw.x, raw.y);
}

export function pickAccessHallSpawns(puzzleCount: number): {
  computers: WallSlot[];
  secret: WallSlot;
} {
  const pool = [...ACCESS_HALL_WALL_SLOTS];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return {
    computers: pool.slice(0, puzzleCount),
    secret: SECRET_COMPUTER_SLOTS[Math.floor(Math.random() * SECRET_COMPUTER_SLOTS.length)],
  };
}