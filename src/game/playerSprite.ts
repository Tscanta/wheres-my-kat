import Phaser from 'phaser';
import { resolveAssetUrl } from './cutsceneMedia';

export interface PlayerAnimCounts {
  idle: number;
  jump: number;
  dead: number;
}

export const DEFAULT_PLAYER_COUNTS: PlayerAnimCounts = {
  idle: 15,
  jump: 15,
  dead: 15,
};

export function preloadPlayerSprites(
  scene: Phaser.Scene,
  counts: PlayerAnimCounts = DEFAULT_PLAYER_COUNTS
) {
  for (let i = 1; i <= counts.idle; i++) {
    const file = encodeURIComponent(`Idle (${i}).png`);
    scene.load.image(`player-idle-${i}`, resolveAssetUrl(`assets/player/Idle/${file}`));
  }

  for (let i = 1; i <= counts.jump; i++) {
    const file = encodeURIComponent(`Jump (${i}).png`);
    scene.load.image(`player-jump-${i}`, resolveAssetUrl(`assets/player/Jump/${file}`));
  }

  for (let i = 1; i <= counts.dead; i++) {
    const file = encodeURIComponent(`Dead (${i}).png`);
    scene.load.image(`player-dead-${i}`, resolveAssetUrl(`assets/player/Dead/${file}`));
  }
}

export function createPlayerAnimations(
  scene: Phaser.Scene,
  counts: PlayerAnimCounts = DEFAULT_PLAYER_COUNTS
) {
  const frameList = (prefix: string, count: number) =>
    Array.from({ length: count }, (_, idx) => ({ key: `${prefix}-${idx + 1}` }));

  if (!scene.anims.exists('player-idle')) {
    scene.anims.create({
      key: 'player-idle',
      frames: frameList('player-idle', counts.idle),
      frameRate: 10,
      repeat: -1,
    });
  }

  if (!scene.anims.exists('player-move')) {
    scene.anims.create({
      key: 'player-move',
      frames: frameList('player-jump', counts.jump),
      frameRate: 12,
      repeat: -1,
    });
  }

  if (!scene.anims.exists('player-dead')) {
    scene.anims.create({
      key: 'player-dead',
      frames: frameList('player-dead', counts.dead),
      frameRate: 10,
      repeat: 0,
    });
  }
}