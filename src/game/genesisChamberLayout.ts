import Phaser from 'phaser';

export interface RectBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface RoomSlot {
  x: number;
  y: number;
  width: number;
  height: number;
  side: 'top' | 'bottom' | 'left' | 'right';
  interactX: number;
  interactY: number;
}

export const GENESIS_CHAMBER_PLAYER_START = { x: 320, y: 236 };
export const GENESIS_CHAMBER_DOOR_POS = { x: 320, y: 68 };
export const GENESIS_CHAMBER_DOOR_STOP = { x: 320, y: 118 };

export const WALKABLE_RECTS: RectBox[] = [
  // Main floor rectangle (top-left x, y, width, height in 640x360 space)
  { x: 112, y: 114, width: 416, height: 164 },
  // Doorway approach tongue
  { x: 280, y: 86, width: 80, height: 48 },
];

export const GENESIS_CHAMBER_BOOKSHELF_SLOT: RoomSlot = {
  x: 420,
  y: 96,
  width: 64,
  height: 44,
  side: 'top',
  interactX: 420,
  interactY: 136,
};

export const GENESIS_CHAMBER_SECRET_SLOT: RoomSlot = {
  x: 540,
  y: 250,
  width: 48,
  height: 54,
  side: 'right',
  interactX: 496,
  interactY: 204,
};

export const GENESIS_CHAMBER_PUZZLE_SLOTS: RoomSlot[] = [
  { x: 150, y: 98, width: 65, height: 60, side: 'top', interactX: 205, interactY: 138 },
  { x: 468, y: 98, width: 78, height: 46, side: 'top', interactX: 465, interactY: 138 },
  { x: 100, y: 255, width: 82, height: 46, side: 'bottom', interactX: 472, interactY: 228 },
];

function pointInRect(x: number, y: number, r: RectBox, pad = 0): boolean {
  return (
    x >= r.x + pad &&
    x <= r.x + r.width - pad &&
    y >= r.y + pad &&
    y <= r.y + r.height - pad
  );
}

export function isWalkableGenesisChamber(x: number, y: number, rPad = 12): boolean {
  const pad = rPad * 0.5;
  return WALKABLE_RECTS.some((r) => pointInRect(x, y, r, pad));
}

export function clampToGenesisChamber(
  x: number,
  y: number,
  rPad = 12
): { x: number; y: number } {
  const pad = rPad * 0.5;
  if (isWalkableGenesisChamber(x, y, rPad)) {
    return { x, y };
  }

  let best = { x, y };
  let bestDist = Infinity;

  for (const r of WALKABLE_RECTS) {
    const cx = Phaser.Math.Clamp(x, r.x + pad, r.x + r.width - pad);
    const cy = Phaser.Math.Clamp(y, r.y + pad, r.y + r.height - pad);
    const dist = Math.hypot(x - cx, y - cy);
    if (dist < bestDist) {
      bestDist = dist;
      best = { x: cx, y: cy };
    }
  }

  return best;
}