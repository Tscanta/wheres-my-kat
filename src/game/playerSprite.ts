import Phaser from 'phaser';
import { resolveAssetUrl } from './cutsceneMedia';

export type FacingDir = 'down' | 'left' | 'right' | 'up';

const BASE = 'assets/player/player2';

export function preloadPlayerSprites(scene: Phaser.Scene) {
  scene.load.image('player-front-1', resolveAssetUrl(`${BASE}/01_front_frame_1.png`));
  scene.load.image('player-front-idle', resolveAssetUrl(`${BASE}/01_front_frame_idle.png`));
  scene.load.image('player-front-3', resolveAssetUrl(`${BASE}/01_front_frame_3.png`));

  scene.load.image('player-side-a-1', resolveAssetUrl(`${BASE}/02_side_a_frame_1.png`));
  scene.load.image('player-side-a-idle-left', resolveAssetUrl(`${BASE}/02_side_a_frame_idle_left.png`));
  scene.load.image('player-side-a-3', resolveAssetUrl(`${BASE}/02_side_a_frame_3.png`));

  scene.load.image('player-side-b-1', resolveAssetUrl(`${BASE}/03_side_b_frame_1.png`));
  scene.load.image('player-side-b-idle-right', resolveAssetUrl(`${BASE}/03_side_b_frame_idle_right.png`));
  scene.load.image('player-side-b-3', resolveAssetUrl(`${BASE}/03_side_b_frame_3.png`));

  scene.load.image('player-back-1', resolveAssetUrl(`${BASE}/04_back_frame_1.png`));
  scene.load.image('player-back-idle-back', resolveAssetUrl(`${BASE}/04_back_frame_idle_back.png`));
  scene.load.image('player-back-3', resolveAssetUrl(`${BASE}/04_back_frame_3.png`));
}

export function createPlayerAnimations(scene: Phaser.Scene) {
  const defs: Array<{ key: string; frames: string[]; frameRate: number; repeat: number }> = [
    {
      key: 'player-idle-down',
      frames: ['player-front-idle'],
      frameRate: 1,
      repeat: -1,
    },
    {
      key: 'player-idle-left',
      frames: ['player-side-a-idle-left'],
      frameRate: 1,
      repeat: -1,
    },
    {
      key: 'player-idle-right',
      frames: ['player-side-b-idle-right'],
      frameRate: 1,
      repeat: -1,
    },
    {
      key: 'player-idle-up',
      frames: ['player-back-idle-back'],
      frameRate: 1,
      repeat: -1,
    },
    {
      key: 'player-move-down',
      frames: ['player-front-1', 'player-front-idle', 'player-front-3'],
      frameRate: 8,
      repeat: -1,
    },
    {
      key: 'player-move-left',
      frames: ['player-side-a-1', 'player-side-a-idle-left', 'player-side-a-3'],
      frameRate: 8,
      repeat: -1,
    },
    {
      key: 'player-move-right',
      frames: ['player-side-b-1', 'player-side-b-idle-right', 'player-side-b-3'],
      frameRate: 8,
      repeat: -1,
    },
    {
      key: 'player-move-up',
      frames: ['player-back-1', 'player-back-idle-back', 'player-back-3'],
      frameRate: 8,
      repeat: -1,
    },
  ];

  for (const def of defs) {
    if (scene.anims.exists(def.key)) continue;
    scene.anims.create({
      key: def.key,
      frames: def.frames.map((key) => ({ key })),
      frameRate: def.frameRate,
      repeat: def.repeat,
    });
  }
}

export function getPlayerIdleAnim(dir: FacingDir): string {
  switch (dir) {
    case 'left':
      return 'player-idle-left';
    case 'right':
      return 'player-idle-right';
    case 'up':
      return 'player-idle-up';
    default:
      return 'player-idle-down';
  }
}

export function getPlayerMoveAnim(dir: FacingDir): string {
  switch (dir) {
    case 'left':
      return 'player-move-left';
    case 'right':
      return 'player-move-right';
    case 'up':
      return 'player-move-up';
    default:
      return 'player-move-down';
  }
}