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

// Same door position & stop point as Room 1 & Room 2
export const NEURAL_RESEARCH_DOOR_POS = { x: 320, y: 60 };
export const NEURAL_RESEARCH_DOOR_STOP = { x: 320, y: 116 };
export const NEURAL_RESEARCH_PLAYER_START = { x: 320, y: 236 };

// Walkable floor bounds for Room 3 (adjust to match your Neural Research PNG)
const WALKABLE_RECTS: RectBox[] = [
  { x: 112, y: 120, width: 468, height: 158 },
  { x: 280, y: 86, width: 80, height: 48 },
];

// ============================================================================
// ROOM 3 FIXED HITBOXES (exact hitbox coords preserved; interact coords updated)
// ============================================================================
export const NEURAL_RESEARCH_PUZZLE_SLOTS: FixedHallSlot[] = [
  // Puzzle 1
  { x: 220, y: 80, width: 78, height: 34, interactX: 220, interactY: 132 },
  // Puzzle 2
  { x: 489, y: 97, width: 74, height: 36, interactX: 489, interactY: 134 },
  // Puzzle 3
  { x: 88, y: 173, width: 58, height: 38, interactX: 148, interactY: 196 },
];

// Story hitbox (bookshelf / console)
export const NEURAL_RESEARCH_BOOKSHELF_SLOT: FixedHallSlot = {
  x: 500,
  y: 296,
  width: 82,
  height: 34,
  interactX: 500,
  interactY: 264,
};

// Secret hitbox (amber/yellow)
export const NEURAL_RESEARCH_SECRET_SLOT: FixedHallSlot = {
  x: 566,
  y: 190,
  width: 64,
  height: 32,
  interactX: 516,
  interactY: 192,
};

function pointInRect(x: number, y: number, r: RectBox, pad = 0): boolean {
  return (
    x >= r.x + pad &&
    x <= r.x + r.width - pad &&
    y >= r.y + pad &&
    y <= r.y + r.height - pad
  );
}

export function isWalkableNeuralResearch(x: number, y: number, radius = 12): boolean {
  const rPad = y < 122 ? Math.min(radius, 8) : radius;
  return WALKABLE_RECTS.some((r) => pointInRect(x, y, r, rPad * 0.5));
}

export function clampToNeuralResearch(x: number, y: number, radius = 12): { x: number; y: number } {
  if (isWalkableNeuralResearch(x, y, radius)) return { x, y };

  let bestX = NEURAL_RESEARCH_PLAYER_START.x;
  let bestY = NEURAL_RESEARCH_PLAYER_START.y;
  let bestDist = Infinity;

  for (const r of WALKABLE_RECTS) {
    for (let sx = r.x + radius; sx <= r.x + r.width - radius; sx += 12) {
      for (let sy = r.y + radius; sy <= r.y + r.height - radius; sy += 12) {
        if (!isWalkableNeuralResearch(sx, sy, radius)) continue;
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