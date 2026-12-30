export interface RectBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface FixedHallSlot {
  x: number;
  y: number;
  width: number;
  height: number;
  interactX: number;
  interactY: number;
}

// Same door position & stop point as Rooms 1–3
export const THE_ARCHIVE_DOOR_POS = { x: 320, y: 45 };
export const THE_ARCHIVE_DOOR_STOP = { x: 320, y: 116 };
export const THE_ARCHIVE_PLAYER_START = { x: 320, y: 236 };

// Walkable floor bounds for Room 4 (adjust to match your Archive PNG)
export const WALKABLE_RECTS: RectBox[] = [
  { x: 112, y: 74, width: 468, height: 204 }, // 8px higher than y: 82
  { x: 280, y: 66, width: 80, height: 68 },   // 8px higher for the door gap
];

// ============================================================================
// ROOM 4 FIXED HITBOXES (exact hitbox coords preserved; interact coords updated)
// ============================================================================
export const THE_ARCHIVE_PUZZLE_SLOTS: FixedHallSlot[] = [
  // Puzzle 1
  { x: 208, y: 60, width: 78, height: 34, interactX: 208, interactY: 128 },
  // Puzzle 2
  { x: 466, y: 64, width: 74, height: 36, interactX: 466, interactY: 128 },
  // Puzzle 3
  { x: 470, y: 270, width: 58, height: 38, interactX: 470, interactY: 228 },
];

// Story hitbox (bookshelf / archive console)
export const THE_ARCHIVE_BOOKSHELF_SLOT: FixedHallSlot = {
  x: 85,
  y: 79,
  width: 82,
  height: 34,
  interactX: 132,
  interactY: 132,
};

// Secret hitbox (amber/yellow)
export const THE_ARCHIVE_SECRET_SLOT: FixedHallSlot = {
  x: 566,
  y: 196,
  width: 64,
  height: 32,
  interactX: 516,
  interactY: 196,
};

function pointInRect(x: number, y: number, r: RectBox, pad = 0): boolean {
  return (
    x >= r.x + pad &&
    x <= r.x + r.width - pad &&
    y >= r.y + pad &&
    y <= r.y + r.height - pad
  );
}

export function isWalkableTheArchive(x: number, y: number, radius = 12): boolean {
  const rPad = y < 122 ? Math.min(radius, 8) : radius;
  return WALKABLE_RECTS.some((r) => pointInRect(x, y, r, rPad * 0.5));
}

export function clampToTheArchive(x: number, y: number, radius = 12): { x: number; y: number } {
  if (isWalkableTheArchive(x, y, radius)) return { x, y };

  let bestX = THE_ARCHIVE_PLAYER_START.x;
  let bestY = THE_ARCHIVE_PLAYER_START.y;
  let bestDist = Infinity;

  for (const r of WALKABLE_RECTS) {
    for (let sx = r.x + radius; sx <= r.x + r.width - radius; sx += 12) {
      for (let sy = r.y + radius; sy <= r.y + r.height - radius; sy += 12) {
        if (!isWalkableTheArchive(sx, sy, radius)) continue;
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