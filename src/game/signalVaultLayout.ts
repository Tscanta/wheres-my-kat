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

// Same door position & stop point as Room 1 (Access Hall)
export const SIGNAL_VAULT_DOOR_POS = { x: 323, y: 45 };
export const SIGNAL_VAULT_DOOR_STOP = { x: 320, y: 116 };
export const SIGNAL_VAULT_PLAYER_START = { x: 320, y: 236 };

// Walkable floor bounds for Room 2 (adjust to match your Signal Vault PNG)
const WALKABLE_RECTS: RectBox[] = [
  { x: 112, y: 120, width: 468, height: 158 },
  { x: 280, y: 86, width: 80, height: 48 },
];

// ============================================================================
// ROOM 2 FIXED HITBOXES (adjust x, y, width, height to match your PNG props)
// ============================================================================
export const SIGNAL_VAULT_PUZZLE_SLOTS: FixedHallSlot[] = [
  // Puzzle 1 (top-left green console)
  { x: 188, y: 80, width: 78, height: 34, interactX: 188, interactY: 126 },
  // Puzzle 2 (top-right green console)
  { x: 470, y: 80, width: 74, height: 36, interactX: 470, interactY: 126 },
  // Puzzle 3 (bottom-left green console)
  { x: 150, y: 260, width: 58, height: 38, interactX: 150, interactY: 222 },
];

// Story hitbox (pawprints / floor console)
export const SIGNAL_VAULT_BOOKSHELF_SLOT: FixedHallSlot = {
  x: 367,
  y: 120,
  width: 82,
  height: 34,
  interactX: 367,
  interactY: 160,
};

// Secret hitbox (right-side amber terminal)
export const SIGNAL_VAULT_SECRET_SLOT: FixedHallSlot = {
  x: 566,
  y: 111,
  width: 64,
  height: 32,
  interactX: 514,
  interactY: 148,
};

function pointInRect(x: number, y: number, r: RectBox, pad = 0): boolean {
  return (
    x >= r.x + pad &&
    x <= r.x + r.width - pad &&
    y >= r.y + pad &&
    y <= r.y + r.height - pad
  );
}

export function isWalkableSignalVault(x: number, y: number, radius = 12): boolean {
  const rPad = y < 122 ? Math.min(radius, 8) : radius;
  return WALKABLE_RECTS.some((r) => pointInRect(x, y, r, rPad * 0.5));
}

export function clampToSignalVault(x: number, y: number, radius = 12): { x: number; y: number } {
  if (isWalkableSignalVault(x, y, radius)) return { x, y };

  let bestX = SIGNAL_VAULT_PLAYER_START.x;
  let bestY = SIGNAL_VAULT_PLAYER_START.y;
  let bestDist = Infinity;

  for (const r of WALKABLE_RECTS) {
    for (let sx = r.x + radius; sx <= r.x + r.width - radius; sx += 12) {
      for (let sy = r.y + radius; sy <= r.y + r.height - radius; sy += 12) {
        if (!isWalkableSignalVault(sx, sy, radius)) continue;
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