import Phaser from 'phaser';

export interface WalkTargetMarker {
  x: number;
  y: number;
  width?: number;
  height?: number;
}

export interface WalkBoundsConfig {
  rect: { x: number; y: number; width: number; height: number };
}

export interface HitboxDebugController {
  setMarkers: (markers: WalkTargetMarker[]) => void;
  setBounds: (bounds: WalkBoundsConfig) => void;
  update: (
    enabled: boolean,
    playerX: number,
    playerY: number,
    targetPos: { x: number; y: number } | null
  ) => void;
  destroy: () => void;
}

export function createHitboxDebugOverlay(_scene: Phaser.Scene): HitboxDebugController {
  return {
    setMarkers() {},
    setBounds() {},
    update() {},
    destroy() {},
  };
}