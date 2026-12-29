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

export const ACCESS_HALL_DOOR_POS = { x: 320, y: 94 };
export const ACCESS_HALL_DOOR_STOP = { x: 320, y: 128 };
export const ACCESS_HALL_PLAYER_START = { x: 320, y: 242 };

// Walkable tiled floor only (excludes black void, outer walls, and bottom cutout)
const WALKABLE_RECTS: RectBox[] = [
  { x: 112, y: 120, width: 468, height: 158 }, // main tiled hall
  { x: 288, y: 92, width: 64, height: 36 },    // front door alcove approach
];

// Solid built-in desk + full-width bottom cutout shield (blocks left-side entry)
const SOLID_RECTS: RectBox[] = [
  { x: 125, y: 256, width: 150, height: 42 },  // lower-left reception desk
  { x: 268, y: 268, width: 104, height: 92 },  // cutout + left/right lip guard
];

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
  // Hard wall across the bottom cutout so you can't slip in from the left lip
  if (x >= 270 && x <= 370 && y >= 262) return false;

  const onFloor = WALKABLE_RECTS.some((r) => pointInRect(x, y, r, radius * 0.5));
  if (!onFloor) return false;

  const hitsSolid = SOLID_RECTS.some(
    (r) =>
      x >= r.x - radius &&
      x <= r.x + r.width + radius &&
      y >= r.y - radius &&
      y <= r.y + r.height + radius
  );
  return !hitsSolid;
}

export function clampToAccessHall(x: number, y: number, radius = 12): { x: number; y: number } {
  if (isWalkableAccessHall(x, y, radius)) return { x, y };

  let bestX = ACCESS_HALL_PLAYER_START.x;
  let bestY = ACCESS_HALL_PLAYER_START.y;
  let bestDist = Infinity;

  for (const r of WALKABLE_RECTS) {
    const minX = r.x + radius;
    const maxX = r.x + r.width - radius;
    const minY = r.y + radius;
    const maxY = r.y + r.height - radius;

    for (let sx = minX; sx <= maxX; sx += 12) {
      for (let sy = minY; sy <= maxY; sy += 12) {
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
  const computers = pool.slice(0, puzzleCount);
  const secret =
    SECRET_COMPUTER_SLOTS[Math.floor(Math.random() * SECRET_COMPUTER_SLOTS.length)];
  return { computers, secret };
}