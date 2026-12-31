import Phaser from 'phaser';
import { resolveAssetUrl } from './cutsceneMedia';
import {
  openKatinatorRiddleModal,
  pickNextKatinatorRiddle,
  type KatinatorRiddle,
  type KatinatorSolveResult,
} from './katinatorRiddle';
import type { DialogueLine } from './types';

export interface SystemCoreDoorInterceptState {
  intercepted: boolean;
  sequenceRunning: boolean;
  catMonsterAppeared: boolean;
  riddleOpen: boolean;
  riddleSolved: boolean;
  activeRiddle: KatinatorRiddle | null;
}

export interface SystemCoreCatMonsterRefs {
  sprite: Phaser.GameObjects.GameObject | null;
  smokeTimer: Phaser.Time.TimerEvent | null;
  delayTimer: Phaser.Time.TimerEvent | null;
}

const SMOKE_FILES = [
  'smoke_01_small.png',
  'smoke_02_growing.png',
  'smoke_03_full.png',
  'smoke_04_dense_cloud.png',
  'smoke_05_breaking_up.png',
  'smoke_06_dispersing.png',
] as const;

export const SYSTEM_CORE_SMOKE_KEYS = SMOKE_FILES.map(
  (_, idx) => `system-core-smoke-${idx + 1}`
);
export const SYSTEM_CORE_SMOKE_ANIM = 'system-core-smoke-anim';

export function preloadSystemCoreSmoke(scene: Phaser.Scene): void {
  SMOKE_FILES.forEach((file, idx) => {
    const key = SYSTEM_CORE_SMOKE_KEYS[idx];
    if (!scene.textures.exists(key)) {
      scene.load.image(key, resolveAssetUrl(`assets/effects/smoke/${file}`));
    }
  });
}

export function ensureSystemCoreSmokeAnim(scene: Phaser.Scene): boolean {
  if (scene.anims.exists(SYSTEM_CORE_SMOKE_ANIM)) return true;

  const allLoaded = SYSTEM_CORE_SMOKE_KEYS.every((key) => scene.textures.exists(key));
  if (!allLoaded) return false;

  scene.anims.create({
    key: SYSTEM_CORE_SMOKE_ANIM,
    frames: SYSTEM_CORE_SMOKE_KEYS.map((key) => ({ key })),
    frameRate: 10,
    repeat: 0,
  });

  return true;
}

export function createSystemCoreDoorInterceptState(): SystemCoreDoorInterceptState {
  return {
    intercepted: false,
    sequenceRunning: false,
    catMonsterAppeared: false,
    riddleOpen: false,
    riddleSolved: false,
    activeRiddle: null,
  };
}

export function createSystemCoreCatMonsterRefs(): SystemCoreCatMonsterRefs {
  return {
    sprite: null,
    smokeTimer: null,
    delayTimer: null,
  };
}

export function cleanupSystemCoreCatMonster(refs: SystemCoreCatMonsterRefs): void {
  refs.delayTimer?.remove(false);
  refs.delayTimer = null;
  refs.smokeTimer?.remove(false);
  refs.smokeTimer = null;
  refs.sprite?.destroy();
  refs.sprite = null;
}

export function spawnDoorSmoke(scene: Phaser.Scene, x: number, y: number): void {
  if (!ensureSystemCoreSmokeAnim(scene)) {
    const puffs = 14;
    for (let i = 0; i < puffs; i++) {
      const angle = (Math.PI * 2 * i) / puffs + Phaser.Math.FloatBetween(-0.25, 0.25);
      const radius = Phaser.Math.Between(6, 12);
      const puff = scene.add
        .circle(
          x + Phaser.Math.Between(-10, 10),
          y + Phaser.Math.Between(-14, 10),
          radius,
          i % 2 === 0 ? 0x94a3b8 : 0x475569,
          0.72
        )
        .setDepth(85);

      scene.tweens.add({
        targets: puff,
        x: puff.x + Math.cos(angle) * Phaser.Math.Between(18, 42),
        y: puff.y + Math.sin(angle) * Phaser.Math.Between(14, 38) - 10,
        scale: Phaser.Math.FloatBetween(1.4, 2.4),
        alpha: 0,
        duration: Phaser.Math.Between(650, 1150),
        ease: 'Cubic.easeOut',
        onComplete: () => puff.destroy(),
      });
    }
    return;
  }

  const smoke = scene.add
    .sprite(x, y + 6, SYSTEM_CORE_SMOKE_KEYS[0])
    .setDepth(85)
    .setScale(0.22);

  smoke.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => {
    smoke.destroy();
  });

  smoke.play(SYSTEM_CORE_SMOKE_ANIM);
}

function spawnCatMonsterPlaceholder(params: {
  scene: Phaser.Scene;
  x: number;
  y: number;
  refs: SystemCoreCatMonsterRefs;
  onClick: () => void;
}): void {
  const { scene, x, y, refs, onClick } = params;
  refs.sprite?.destroy();

  const container = scene.add.container(x, y + 36).setDepth(92).setAlpha(0);
  const body = scene.add.rectangle(0, 0, 28, 22, 0x1e293b, 1).setStrokeStyle(2, 0xf43f5e, 1);
  const earL = scene.add.triangle(-9, -15, -5, 4, 0, -6, 5, 4, 0x1e293b);
  const earR = scene.add.triangle(9, -15, -5, 4, 0, -6, 5, 4, 0x1e293b);
  const eyeL = scene.add.rectangle(-6, -2, 4, 4, 0xfef08a, 1);
  const eyeR = scene.add.rectangle(6, -2, 4, 4, 0xfef08a, 1);
  const tag = scene.add
    .text(0, -28, 'KATINATOR', {
      fontFamily: '"Courier New", Courier, monospace',
      fontSize: '9px',
      color: '#fda4af',
    })
    .setOrigin(0.5);

  container.add([body, earL, earR, eyeL, eyeR, tag]);
  container.setSize(44, 44).setInteractive({ useHandCursor: true });
  container.on('pointerdown', onClick);
  refs.sprite = container;

  scene.tweens.add({
    targets: container,
    alpha: 1,
    y: y + 26,
    duration: 450,
    ease: 'Back.easeOut',
  });

  scene.tweens.add({
    targets: container,
    y: y + 21,
    duration: 900,
    yoyo: true,
    repeat: -1,
    ease: 'Sine.easeInOut',
  });
}

export function tryInterceptSystemCoreDoor(params: {
  scene: Phaser.Scene;
  isSystemCore: boolean;
  door: Phaser.GameObjects.Image;
  state: SystemCoreDoorInterceptState;
  refs: SystemCoreCatMonsterRefs;
  startDialogue: (lines: DialogueLine[], onComplete?: () => void) => void;
  setOverlayOpen: (open: boolean) => void;
  onRiddleSolved: (pointsEarned: number) => void;
  delayBeforeSmokeMs?: number;
  placeholderDialogue?: DialogueLine[];
}): boolean {
  const {
    scene,
    isSystemCore,
    door,
    state,
    refs,
    startDialogue,
    setOverlayOpen,
    onRiddleSolved,
    delayBeforeSmokeMs = 900,
    placeholderDialogue,
  } = params;

  if (!isSystemCore || state.riddleSolved) {
    return false;
  }

  if (state.sequenceRunning || state.riddleOpen) {
    return true;
  }

  const openRiddle = () => {
    if (state.riddleSolved || state.riddleOpen) return;
    const riddle = state.activeRiddle ?? pickNextKatinatorRiddle();
    state.activeRiddle = riddle;
    state.riddleOpen = true;
    setOverlayOpen(true);

    openKatinatorRiddleModal({
      riddle,
      onClose: () => {
        state.riddleOpen = false;
        setOverlayOpen(false);
      },
      onSolved: (result: KatinatorSolveResult) => {
        state.riddleOpen = false;
        state.riddleSolved = true;
        setOverlayOpen(false);
        onRiddleSolved(result.pointsEarned);

        startDialogue(result.defeatDialogue, () => {
          spawnDoorSmoke(scene, door.x, door.y);
          const target = refs.sprite;
          refs.sprite = null;
          if (target) {
            scene.tweens.add({
              targets: target,
              alpha: 0,
              duration: 380,
              onComplete: () => target.destroy(),
            });
          }
        });
      },
    });
  };

  // Already summoned: clicking the door again re-opens Katinator's riddle
  if (state.catMonsterAppeared) {
    openRiddle();
    return true;
  }

  state.intercepted = true;
  state.sequenceRunning = true;
  state.activeRiddle = pickNextKatinatorRiddle();

  const lines: DialogueLine[] = placeholderDialogue ?? [
    {
      speaker: 'You',
      text: '.   .   .',
      portraitColor: 0x94a3b8,
    },
    {
      speaker: 'You',
      text: 'hmm this is weird, I have all the keys but the door does not seem to open.',
      portraitColor: 0xfacc15,
    },
    {
      speaker: 'You',
      text: 'Wait—where is that sound coming from?',
      portraitColor: 0xfacc15,
    },
  ];

  startDialogue(lines, () => {
    refs.delayTimer?.remove(false);
    refs.delayTimer = scene.time.delayedCall(delayBeforeSmokeMs, () => {
      spawnDoorSmoke(scene, door.x, door.y);

      refs.smokeTimer?.remove(false);
      refs.smokeTimer = scene.time.delayedCall(550, () => {
        spawnCatMonsterPlaceholder({
          scene,
          x: door.x,
          y: door.y,
          refs,
          onClick: openRiddle,
        });
        state.catMonsterAppeared = true;
        state.sequenceRunning = false;

        startDialogue(
          [
            {
              speaker: 'Katinator',
              text: 'You fool, you dare enter this chamber',
              portraitColor: 0xf43f5e,
            },
            {
              speaker: 'Katinator',
              text: 'solve this riddle to pass, or face my wrath!',
              portraitColor: 0xf43f5e,
            },
          ],
          openRiddle
        );
      });
    });
  });

  return true;
}