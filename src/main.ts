import Phaser from 'phaser';
import { ALL_LEVELS } from './game/levels';
import { audioSettings, devSettings, openOptionsMenu } from './game/optionsMenu';
import type { DialogueLine, LevelConfig, PuzzleData } from './game/types';
import './style.css';
import { mountMenuOverlay, unmountMenuOverlay } from './game/menuOverlay';
import { mountNamePrompt, unmountNamePrompt } from './game/namePrompt';
import {
  isImageMedia,
  mountCutsceneSequence,
  resolveAssetUrl,
  unmountCutsceneImage,
  SCENE_1_TEXT,
  SCENE_2_TEXT,
  SCENE_3_TEXT,
  SCENE_4_TEXT,
  SCENE_5_TEXT,
  SCENE_6_TEXT,
  type CutsceneSlide,
} from './game/cutsceneMedia';
import {
  createPlayerAnimations,
  getPlayerIdleAnim,
  getPlayerMoveAnim,
  preloadPlayerSprites,
  type FacingDir,
} from './game/playerSprite';
import { mountLevelTitleCard, unmountLevelTitleCard } from './game/levelTitleCard';
import { openPuzzleModalUI, unmountPuzzleModal } from './game/puzzleModal';
import { openGameCompleteModal, unmountGameCompleteModal } from './game/gameCompleteModal';
import {
  getPuzzleAnswer,
  mountMasterKey,
  unmountMasterKey,
  type MasterKeyController,
} from './game/masterKey';
import { unmountKatinatorRiddleModal } from './game/katinatorRiddle';
import {
  ACCESS_HALL_BOOKSHELF_SLOT,
  ACCESS_HALL_DOOR_POS,
  ACCESS_HALL_DOOR_STOP,
  ACCESS_HALL_PLAYER_START,
  ACCESS_HALL_PUZZLE_SLOTS,
  ACCESS_HALL_SECRET_SLOT,
  clampToAccessHall,
  getWallInteractPos,
  isWalkableAccessHall,
  pickAccessHallSpawns,
  type WallSlot,
} from './game/accessHallLayout';
// Room 2 (Signal Vault) layout helpers
import {
  clampToSignalVault,
  isWalkableSignalVault,
  SIGNAL_VAULT_BOOKSHELF_SLOT,
  SIGNAL_VAULT_DOOR_POS,
  SIGNAL_VAULT_DOOR_STOP,
  SIGNAL_VAULT_PLAYER_START,
  SIGNAL_VAULT_PUZZLE_SLOTS,
  SIGNAL_VAULT_SECRET_SLOT,
} from './game/signalVaultLayout';
// Room 3 (Neural Research) layout helpers
import {
  clampToNeuralResearch,
  isWalkableNeuralResearch,
  NEURAL_RESEARCH_BOOKSHELF_SLOT,
  NEURAL_RESEARCH_DOOR_POS,
  NEURAL_RESEARCH_DOOR_STOP,
  NEURAL_RESEARCH_PLAYER_START,
  NEURAL_RESEARCH_PUZZLE_SLOTS,
  NEURAL_RESEARCH_SECRET_SLOT,
} from './game/neuralResearchLayout';
// Room 4 (The Archive) layout helpers
import {
  clampToTheArchive,
  isWalkableTheArchive,
  THE_ARCHIVE_BOOKSHELF_SLOT,
  THE_ARCHIVE_DOOR_POS,
  THE_ARCHIVE_DOOR_STOP,
  THE_ARCHIVE_PLAYER_START,
  THE_ARCHIVE_PUZZLE_SLOTS,
  THE_ARCHIVE_SECRET_SLOT,
  WALKABLE_RECTS as THE_ARCHIVE_WALKABLE_RECTS,
} from './game/theArchiveLayout';
// Room 5 (System Core) layout helpers
import {
  clampToSystemCore,
  isWalkableSystemCore,
  SYSTEM_CORE_BOOKSHELF_SLOT,
  SYSTEM_CORE_DOOR_POS,
  SYSTEM_CORE_DOOR_STOP,
  SYSTEM_CORE_PLAYER_START,
  SYSTEM_CORE_PUZZLE_SLOTS,
  SYSTEM_CORE_SECRET_SLOT,
  WALKABLE_RECTS as SYSTEM_CORE_WALKABLE_RECTS,
} from './game/systemCoreLayout';
// Room 6 (Genesis Chamber) layout helpers
import {
  clampToGenesisChamber,
  GENESIS_CHAMBER_BOOKSHELF_SLOT,
  GENESIS_CHAMBER_DOOR_POS,
  GENESIS_CHAMBER_DOOR_STOP,
  GENESIS_CHAMBER_PLAYER_START,
  GENESIS_CHAMBER_PUZZLE_SLOTS,
  GENESIS_CHAMBER_SECRET_SLOT,
  isWalkableGenesisChamber,
  WALKABLE_RECTS as GENESIS_CHAMBER_WALKABLE_RECTS,
} from './game/genesisChamberLayout';
import {
  createWalkableRectOverlay,
  type WalkableRectController,
} from './game/walkableRectOverlay';
import {
  cleanupSystemCoreCatMonster,
  createSystemCoreCatMonsterRefs,
  createSystemCoreDoorInterceptState,
  preloadSystemCoreSmoke,
  tryInterceptSystemCoreDoor,
  type SystemCoreCatMonsterRefs,
  type SystemCoreDoorInterceptState,
} from './game/systemCoreDoorIntercept';

type StageMode = 'menu' | 'cutscene' | 'gameplay';

const REQUIRED_KEYS_PER_ROOM = 3;
const SECRET_COLOR = 0xa855f7;

interface AccessHallHitboxEntry {
  rect: Phaser.GameObjects.Rectangle;
  baseColor: number;
  fillAlpha: number;
  strokeAlpha: number;
  solvedColor?: number;
}

type DevSettingsWithWalkable = typeof devSettings & {
  showWalkableRects?: boolean;
};

const INTRO_SLIDES: CutsceneSlide[] = [
  {
    src: 'assets/cutscenes/scene1.jpg',
    durationMs: 26000,
    fadeInMs: 2400,
    fadeOutMs: 1800,
    typewriterMs: 24,
    caption: SCENE_1_TEXT,
  },
  {
    src: 'assets/cutscenes/scene2.jpg',
    durationMs: 22000,
    fadeInMs: 1400,
    fadeOutMs: 1600,
    typewriterMs: 24,
    caption: SCENE_2_TEXT,
  },
  {
    src: 'assets/cutscenes/scene3.jpg',
    durationMs: 18000,
    fadeInMs: 1400,
    fadeOutMs: 1600,
    typewriterMs: 24,
    caption: SCENE_3_TEXT,
  },
  {
    src: 'assets/cutscenes/scene4.jpg',
    durationMs: 22000,
    fadeInMs: 1400,
    fadeOutMs: 1600,
    typewriterMs: 24,
    caption: SCENE_4_TEXT,
  },
  {
    src: 'assets/cutscenes/scene5.jpg',
    durationMs: 18000,
    fadeInMs: 1400,
    fadeOutMs: 1600,
    typewriterMs: 24,
    caption: SCENE_5_TEXT,
  },
  {
    src: 'assets/cutscenes/scene6.jpg',
    durationMs: 20000,
    fadeInMs: 1400,
    fadeOutMs: 1800,
    typewriterMs: 24,
    caption: SCENE_6_TEXT,
  },
];

function formatTime(ms: number): string {
  const totalSec = Math.floor(ms / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

// [LANDMARK: STAGE_MODE]
function setStageMode(mode: StageMode, mediaSrc?: string) {
  const app = document.getElementById('app') as HTMLDivElement | null;
  const bgImg = document.getElementById('menu-backdrop') as HTMLDivElement | null;
  let bgVideo = document.getElementById('menu-bg-video') as HTMLVideoElement | null;
  let cutsceneVideo = document.getElementById('cutscene-video') as HTMLVideoElement | null;

  if (mode !== 'menu') {
    bgImg?.remove();
    bgVideo?.pause();
    bgVideo?.remove();
  }
  if (mode !== 'cutscene') {
    cutsceneVideo?.pause();
    cutsceneVideo?.remove();
    unmountCutsceneImage();
  }

  if (mode === 'menu') {
    const videoUrl = `${import.meta.env.BASE_URL}assets/backgrounds/menu-bg-vid.mp4`;

    if (!bgVideo) {
      bgVideo = document.createElement('video');
      bgVideo.id = 'menu-bg-video';
      document.body.prepend(bgVideo);
    }

    const syncMenuAudio = () => {
      if (!bgVideo) return;
      bgVideo.muted = audioSettings.muted;
      bgVideo.volume = audioSettings.volume / 100;
    };

    bgVideo.src = videoUrl;
    bgVideo.loop = true;
    bgVideo.playsInline = true;
    bgVideo.autoplay = true;
    bgVideo.muted = true;
    bgVideo.volume = audioSettings.volume / 100;
    bgVideo.style.cssText = `
      position: fixed;
      inset: 0;
      width: 100vw;
      height: 100vh;
      object-fit: cover;
      z-index: 0;
      pointer-events: none;
      background: #000000;
    `;
    void bgVideo.play().catch(() => {});

    const unlockAudio = () => {
      if (!bgVideo) return;
      syncMenuAudio();
      void bgVideo.play().catch(() => {});
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
    };
    window.addEventListener('pointerdown', unlockAudio, { once: true });
    window.addEventListener('keydown', unlockAudio, { once: true });
    (window as unknown as { __syncMenuAudio?: () => void }).__syncMenuAudio = syncMenuAudio;

    if (app) {
      app.style.cssText = `
        position: relative;
        z-index: 2;
        width: 100vw;
        height: 100vh;
        background: transparent;
      `;
    }
  } else if (mode === 'cutscene' && mediaSrc) {
    if (isImageMedia(mediaSrc)) {
      cutsceneVideo?.pause();
      cutsceneVideo?.remove();
    } else {
      unmountCutsceneImage();
      if (!cutsceneVideo) {
        cutsceneVideo = document.createElement('video');
        cutsceneVideo.id = 'cutscene-video';
        document.body.appendChild(cutsceneVideo);
      }
      cutsceneVideo.src = resolveAssetUrl(mediaSrc);
      cutsceneVideo.playsInline = true;
      cutsceneVideo.autoplay = true;
      cutsceneVideo.muted = audioSettings.muted;
      cutsceneVideo.volume = audioSettings.volume / 100;
      cutsceneVideo.style.cssText = `
        position: fixed;
        inset: 0;
        width: 100vw;
        height: 100vh;
        object-fit: cover;
        z-index: 50;
        background: #000000;
      `;
      void cutsceneVideo.play().catch(() => {});
    }

    if (app) {
      app.style.cssText = `
        position: relative;
        z-index: 10;
        width: 100vw;
        height: 100vh;
        background: transparent;
      `;
    }
  } else {
    if (app) {
      app.style.cssText = `
        position: relative;
        z-index: 1;
        width: min(100vw, calc(100vh * (640 / 360)));
        height: min(100vh, calc(100vw * (360 / 640)));
        margin: auto;
        overflow: hidden;
        background: #000000;
      `;
    }
  }
}

// =========================================================
// SCENE 1: START MENU
// =========================================================
class StartMenuScene extends Phaser.Scene {
  constructor() {
    super('StartMenuScene');
  }

  create() {
    setStageMode('menu');

    const syncAudio = () => {
      this.sound.mute = audioSettings.muted;
      this.sound.volume = audioSettings.volume / 100;
      (window as unknown as { __syncMenuAudio?: () => void }).__syncMenuAudio?.();
    };
    syncAudio();

    mountMenuOverlay({
      onPlay: () => {
        this.input.enabled = false;
        const menuEl = document.getElementById('kat-menu-overlay') as HTMLDivElement | null;
        if (menuEl) menuEl.style.display = 'none';

        mountNamePrompt({
          onBack: () => {
            if (menuEl) {
              menuEl.style.display = '';
            } else {
              this.scene.restart();
            }
            this.input.enabled = true;
          },
          onContinue: (playerName) => {
            this.input.enabled = true;
            this.scene.start('CutsceneScene', {
              src: INTRO_SLIDES[0].src,
              slides: INTRO_SLIDES,
              playerName,
              nextScene: 'LabRoomScene',
              nextData: {
                levelIndex: 0,
                score: 0,
                startTime: Date.now(),
                playerName,
              },
            });
          },
        });
      },
      onSelectLevel: (idx) => {
        this.scene.start('LabRoomScene', {
          levelIndex: idx,
          score: 0,
          startTime: Date.now(),
        });
      },
      onAudioSync: syncAudio,
    });

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      unmountNamePrompt();
      unmountMenuOverlay();
      setStageMode('gameplay');
    });
  }
}

// =========================================================
// SCENE 1.5: FULL-SCREEN CUTSCENE
// =========================================================
class CutsceneScene extends Phaser.Scene {
  private src = 'assets/cutscenes/scene1.jpg';
  private slides: CutsceneSlide[] = [];
  private playerName = 'Subject';
  private nextScene = 'LabRoomScene';
  private nextData: Record<string, unknown> = { levelIndex: 0, score: 0, startTime: Date.now() };

  constructor() {
    super('CutsceneScene');
  }

  init(data: {
    src?: string;
    slides?: CutsceneSlide[];
    playerName?: string;
    nextScene?: string;
    nextData?: Record<string, unknown>;
  }) {
    if (data.src) this.src = data.src;
    this.slides = data.slides ?? [];
    if (data.playerName) this.playerName = data.playerName;
    if (data.nextData) this.nextData = data.nextData;
    if (data.nextScene) this.nextScene = data.nextScene;
  }

  create() {
    const mediaSrc = this.slides[0]?.src || this.src || 'assets/cutscenes/scene1.jpg';
    setStageMode('cutscene', mediaSrc);

    const finish = () => {
      unmountCutsceneImage();
      this.scene.start(this.nextScene, this.nextData);
    };

    if (isImageMedia(mediaSrc)) {
      const sequenceSlides: CutsceneSlide[] = this.slides.length
        ? this.slides
        : [{ src: mediaSrc, durationMs: 600000 }];

      mountCutsceneSequence({
        slides: sequenceSlides,
        playerName: this.playerName,
        onComplete: finish,
      });
    } else {
      const video = document.getElementById('cutscene-video') as HTMLVideoElement | null;
      video?.addEventListener('ended', finish, { once: true });
      this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
        video?.removeEventListener('ended', finish);
      });
    }

    const skipBtn = this.add
      .text(596, 24, 'SKIP ▸', {
        fontSize: '12px',
        color: '#f8fafc',
        backgroundColor: 'rgba(15,23,42,0.8)',
        padding: { x: 8, y: 4 },
      })
      .setOrigin(1, 0)
      .setDepth(200)
      .setInteractive({ useHandCursor: true });

    skipBtn.on('pointerdown', finish);
    this.input.keyboard?.once('keydown-ESC', finish);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      unmountCutsceneImage();
      setStageMode('gameplay');
    });
  }
}

// =========================================================
// SCENE 2: GAMEPLAY (LEVELS 1 - 6)
// =========================================================
class LabRoomScene extends Phaser.Scene {
  private levelIndex = 0;
  private score = 0;
  private secretsFound = 0;
  private startTime = 0;
  private playerName = 'Subject';
  private gameFinished = false;
  private masterKey?: MasterKeyController;
  private walkableOverlay?: WalkableRectController;
  private walkableRectsVisible = false;
  private systemCoreDoorIntercept: SystemCoreDoorInterceptState =
    createSystemCoreDoorInterceptState();
  private systemCoreCatMonsterRefs: SystemCoreCatMonsterRefs =
    createSystemCoreCatMonsterRefs();

  // [LANDMARK: ROOM_FLAGS]
  private isAccessHall = false;
  private isSignalVault = false; // Room 2 (Signal Vault) flag
  private isNeuralResearch = false; // Room 3 (Neural Research) flag
  private isTheArchive = false; // Room 4 (The Archive) flag
  private isSystemCore = false; // Room 5 (System Core) flag
  private isGenesisChamber = false; // Room 6 (Genesis Chamber) flag
  private hallSpawns: Map<string, WallSlot> = new Map();
  private accessHallHitboxes: AccessHallHitboxEntry[] = []; // shared visual hitbox list for fixed rooms

  private player!: Phaser.GameObjects.Sprite;
  private facing: FacingDir = 'down';
  private door!: Phaser.GameObjects.Image;
  private doorOpened = false;
  private doorOpening = false;
  private statusText!: Phaser.GameObjects.Text;
  private timerText!: Phaser.GameObjects.Text;

  private targetPos: { x: number; y: number } | null = null;
  private pendingAction: (() => void) | null = null;

  private keys = 0;
  private isOverlayOpen = false;
  private solvedIds = new Set<string>();

  // [LANDMARK: DIALOGUE_UI]
  private dialogueGroup!: Phaser.GameObjects.Container;
  private nameBoxBg!: Phaser.GameObjects.Rectangle;
  private dialogueName!: Phaser.GameObjects.Text;
  private dialogueBody!: Phaser.GameObjects.Text;
  private dialogueQueue: DialogueLine[] = [];
  private dialogueOnComplete: (() => void) | null = null;
  private isTyping = false;
  private currentFullText = '';
  private typeTimer?: Phaser.Time.TimerEvent;

  constructor() {
    super('LabRoomScene');
  }

  init(data: {
    levelIndex?: number;
    score?: number;
    secretsFound?: number;
    startTime?: number;
    playerName?: string;
  }) {
    this.levelIndex = data.levelIndex ?? 0;
    this.score = data.score ?? 0;
    this.secretsFound = data.secretsFound ?? 0;
    this.startTime = data.startTime ?? Date.now();
    this.playerName =
      data.playerName?.trim() || localStorage.getItem('kat_player_name')?.trim() || '';
    this.gameFinished = false;
    this.facing = 'down';
    this.isAccessHall = this.levelIndex === 0;
    this.isSignalVault = this.levelIndex === 1;
    this.isNeuralResearch = this.levelIndex === 2;
    this.isTheArchive = this.levelIndex === 3;
    this.isSystemCore = this.levelIndex === 4;
    this.isGenesisChamber = this.levelIndex === 5;
    this.systemCoreDoorIntercept = createSystemCoreDoorInterceptState();
    cleanupSystemCoreCatMonster(this.systemCoreCatMonsterRefs);
    this.systemCoreCatMonsterRefs = createSystemCoreCatMonsterRefs();
    this.hallSpawns.clear();
    this.accessHallHitboxes.length = 0;
    this.doorOpened = false;
    this.doorOpening = false;
    this.keys = 0;
    this.isOverlayOpen = false;
    this.targetPos = null;
    this.pendingAction = null;
    this.solvedIds.clear();
    this.walkableRectsVisible = false;
  }

  preload() {
    preloadPlayerSprites(this);
    preloadSystemCoreSmoke(this);
    this.load.image('access-hall-map', resolveAssetUrl('assets/maps/access-hall.png'));
    this.load.image('signal-vault-map', resolveAssetUrl('assets/maps/signal-vault.png'));
    this.load.image('neural-research-map', resolveAssetUrl('assets/maps/neural-research.png'));
    this.load.image('the-archive-map', resolveAssetUrl('assets/maps/the-archive.png'));
    this.load.image('system-core-map', resolveAssetUrl('assets/maps/system-core.png'));
    this.load.image('genesis-chamber-map', resolveAssetUrl('assets/maps/genesis-chamber.png'));
    this.load.image('puzzle-comp', resolveAssetUrl('assets/objects/puzzle-comp.jpg'));
    this.load.image('door-close', resolveAssetUrl('assets/objects/door_close.png'));
    this.load.image('door-open', resolveAssetUrl('assets/objects/door_open.png'));
    this.load.image('door-close-room2', resolveAssetUrl('assets/objects/door_close_room2.png'));
    this.load.image('door-open-room2', resolveAssetUrl('assets/objects/door_open_room2.png'));
    this.load.image('door-close-room3', resolveAssetUrl('assets/objects/door_close_room3.png'));
    this.load.image('door-open-room3', resolveAssetUrl('assets/objects/door_open_room3.png'));
    this.load.image('door-close-room4', resolveAssetUrl('assets/objects/door_close_room4.png'));
    this.load.image('door-open-room4', resolveAssetUrl('assets/objects/door_open_room4.png'));
    this.load.image('door-close-room5', resolveAssetUrl('assets/objects/door_close_room5.png'));
    this.load.image('door-open-room5', resolveAssetUrl('assets/objects/door_open_room5.png'));
    this.load.image('door-close-room6', resolveAssetUrl('assets/objects/door_close_room6.png'));
    this.load.image('door-open-room6', resolveAssetUrl('assets/objects/door_open_room6.png'));
  }

  private get level(): LevelConfig {
    return ALL_LEVELS[this.levelIndex];
  }

  private get hasFixedRoomLayout(): boolean {
    return (
      this.isAccessHall ||
      this.isSignalVault ||
      this.isNeuralResearch ||
      this.isTheArchive ||
      this.isSystemCore ||
      this.isGenesisChamber
    );
  }

  private getClosedDoorTexture(): string {
    if (this.isGenesisChamber) return 'door-close-room6';
    if (this.isSystemCore) return 'door-close-room5';
    if (this.isTheArchive) return 'door-close-room4';
    if (this.isNeuralResearch) return 'door-close-room3';
    return this.isSignalVault ? 'door-close-room2' : 'door-close';
  }

  private getOpenDoorTexture(): string {
    if (this.isGenesisChamber) return 'door-open-room6';
    if (this.isSystemCore) return 'door-open-room5';
    if (this.isTheArchive) return 'door-open-room4';
    if (this.isNeuralResearch) return 'door-open-room3';
    return this.isSignalVault ? 'door-open-room2' : 'door-open';
  }

  private getDoorSize(): { width: number; height: number } {
    if (this.isSystemCore) return { width: 55, height: 76 };
    if (this.isNeuralResearch) return { width: 62, height: 106 };
    return { width: 44, height: 76 };
  }

  private isWalkableRoom(x: number, y: number): boolean {
    if (this.isAccessHall) return isWalkableAccessHall(x, y);
    if (this.isSignalVault) return isWalkableSignalVault(x, y);
    if (this.isNeuralResearch) return isWalkableNeuralResearch(x, y);
    if (this.isTheArchive) return isWalkableTheArchive(x, y);
    if (this.isSystemCore) return isWalkableSystemCore(x, y);
    if (this.isGenesisChamber) return isWalkableGenesisChamber(x, y);
    return true;
  }

  private clampToRoom(x: number, y: number): { x: number; y: number } {
    if (this.isAccessHall) return clampToAccessHall(x, y);
    if (this.isSignalVault) return clampToSignalVault(x, y);
    if (this.isNeuralResearch) return clampToNeuralResearch(x, y);
    if (this.isTheArchive) return clampToTheArchive(x, y);
    if (this.isSystemCore) return clampToSystemCore(x, y);
    if (this.isGenesisChamber) return clampToGenesisChamber(x, y);
    return { x, y };
  }

  private isWalkableRectOverlayEnabled(): boolean {
    const dev = devSettings as DevSettingsWithWalkable;
    if (typeof dev.showWalkableRects === 'boolean') {
      return dev.showWalkableRects;
    }
    return this.walkableRectsVisible;
  }

  private toggleWalkableRects() {
    const dev = devSettings as DevSettingsWithWalkable;
    const next = !this.isWalkableRectOverlayEnabled();
    this.walkableRectsVisible = next;
    if (typeof dev.showWalkableRects === 'boolean') {
      dev.showWalkableRects = next;
    }
    this.applyDevSettings();
    this.updateHUD(`Walkable rects: ${next ? 'ON' : 'OFF'}`);
  }

  private applyDevSettings() {
    for (const entry of this.accessHallHitboxes) {
      entry.rect.setVisible(true);
      if (devSettings.showHitboxes) {
        const strokeColor = entry.solvedColor ?? entry.baseColor;
        const strokeWidth = entry.solvedColor ? 2.5 : 1.5;
        entry.rect.setFillStyle(entry.baseColor, entry.fillAlpha);
        entry.rect.setStrokeStyle(strokeWidth, strokeColor, entry.strokeAlpha);
      } else {
        entry.rect.setFillStyle(entry.baseColor, 0);
        entry.rect.setStrokeStyle(1.5, entry.baseColor, 0);
      }
    }
    this.walkableOverlay?.setVisible(this.isWalkableRectOverlayEnabled());
    this.masterKey?.setEnabled(devSettings.masterKey);
  }

  private applyPuzzleSolved(
    obj: LevelConfig['objects'][number],
    objView: Phaser.GameObjects.Image | Phaser.GameObjects.Rectangle,
    pts: number
  ) {
    const need = REQUIRED_KEYS_PER_ROOM;
    this.solvedIds.add(obj.puzzle!.id);
    this.score += pts;
    if (obj.isSecret) {
      this.secretsFound++;
    }
    if (objView instanceof Phaser.GameObjects.Image) {
      objView.setAlpha(1).setTint(obj.isSecret ? SECRET_COLOR : 0x22c55e);
    } else if (this.hasFixedRoomLayout) {
      const solvedColor = obj.isSecret ? SECRET_COLOR : 0x22c55e;
      const entry = this.accessHallHitboxes.find((item) => item.rect === objView);
      if (entry) entry.solvedColor = solvedColor;
      if (devSettings.showHitboxes) {
        objView.setStrokeStyle(2.5, solvedColor, 1);
      }
    } else {
      objView.setAlpha(1).setFillStyle(obj.isSecret ? SECRET_COLOR : 0x22c55e);
    }

    if (obj.grantsKey && !obj.isSecret) {
      this.keys++;
    }

    const secretMsg = obj.isSecret ? 'SECRET FOUND! ' : '';
    if (this.keys >= need) {
      if (!this.doorOpened) this.door.setTint(0x86efac);
      this.updateHUD(`${secretMsg}+${pts} pts! Door unlocked (${this.keys}/${need} keys).`);
    } else if (obj.isSecret) {
      this.updateHUD(`${secretMsg}+${pts} pts! (Optional secret — no key)`);
    } else {
      this.updateHUD(`${secretMsg}+${pts} pts! Got 1 key (${this.keys}/${need}).`);
    }
  }

  create() {
    unmountNamePrompt();
    unmountMenuOverlay();
    setStageMode('gameplay');

    const lvl = this.level;
    this.sound.mute = audioSettings.muted;
    this.sound.volume = audioSettings.volume / 100;

    // Floor / Map background
    if (this.isAccessHall) {
      this.add.image(320, 180, 'access-hall-map').setDisplaySize(640, 360).setDepth(-1);
    } else if (this.isSignalVault) {
      this.add.image(320, 180, 'signal-vault-map').setDisplaySize(640, 360).setDepth(-1);
    } else if (this.isNeuralResearch) {
      this.add.image(320, 180, 'neural-research-map').setDisplaySize(640, 360).setDepth(-1);
    } else if (this.isTheArchive) {
      this.add.image(320, 180, 'the-archive-map').setDisplaySize(640, 360).setDepth(-1);
    } else if (this.isSystemCore) {
      this.add.image(320, 180, 'system-core-map').setDisplaySize(640, 360).setDepth(-1);
    } else if (this.isGenesisChamber) {
      this.add.image(320, 180, 'genesis-chamber-map').setDisplaySize(640, 360).setDepth(-1);
    } else {
      this.add.rectangle(320, 180, 600, 320, lvl.floorColor).setStrokeStyle(4, 0x4b5563);
    }

    this.walkableOverlay = createWalkableRectOverlay(this);
    if (this.isTheArchive) {
      this.walkableOverlay.setRects(THE_ARCHIVE_WALKABLE_RECTS);
    } else if (this.isSystemCore) {
      this.walkableOverlay.setRects(SYSTEM_CORE_WALKABLE_RECTS);
    } else if (this.isGenesisChamber) {
      this.walkableOverlay.setRects(GENESIS_CHAMBER_WALKABLE_RECTS);
    }

    // Top-right OPTIONS button + Live Timer
    const optionsBtn = this.add
      .text(446, 26, 'OPTIONS', {
        fontSize: '12px',
        color: '#f8fafc',
        backgroundColor: '#334155',
        padding: { x: 6, y: 2 },
      })
      .setInteractive({ useHandCursor: true });

    optionsBtn.on('pointerdown', () => {
      if (this.isOverlayOpen) return;
      this.isOverlayOpen = true;
      this.sound.mute = audioSettings.muted;
      this.sound.volume = audioSettings.volume / 100;

      openOptionsMenu({
        onClose: () => {
          this.isOverlayOpen = false;
          this.sound.mute = audioSettings.muted;
          this.sound.volume = audioSettings.volume / 100;
          this.applyDevSettings();
        },
        onDevChange: () => {
          this.sound.mute = audioSettings.muted;
          this.sound.volume = audioSettings.volume / 100;
          this.applyDevSettings();
        },
        onSelectLevel: (idx) => {
          this.scene.restart({
            levelIndex: idx,
            score: this.score,
            secretsFound: this.secretsFound,
            startTime: this.startTime,
            playerName: this.playerName,
          });
        },
        onExitToMenu: () => {
          this.scene.start('StartMenuScene');
        },
      });
    });

    this.timerText = this.add.text(516, 26, `Time: ${formatTime(Date.now() - this.startTime)}`, {
      fontSize: '13px',
      color: '#38bdf8',
      fontStyle: 'bold',
    });

    // Bottom HUD
    this.statusText = this.add.text(32, 332, '', { fontSize: '12px', color: '#e5e7eb' });
    this.updateHUD('Click anywhere to move.');

    // [LANDMARK: DOOR_SETUP]
    const doorX = this.isAccessHall
      ? ACCESS_HALL_DOOR_POS.x
      : this.isSignalVault
        ? SIGNAL_VAULT_DOOR_POS.x
        : this.isNeuralResearch
          ? NEURAL_RESEARCH_DOOR_POS.x
          : this.isTheArchive
            ? THE_ARCHIVE_DOOR_POS.x
            : this.isSystemCore
              ? SYSTEM_CORE_DOOR_POS.x
              : this.isGenesisChamber
                ? GENESIS_CHAMBER_DOOR_POS.x
                : lvl.doorPos.x;
    const doorY = this.isAccessHall
      ? ACCESS_HALL_DOOR_POS.y
      : this.isSignalVault
        ? SIGNAL_VAULT_DOOR_POS.y
        : this.isNeuralResearch
          ? NEURAL_RESEARCH_DOOR_POS.y
          : this.isTheArchive
            ? THE_ARCHIVE_DOOR_POS.y
            : this.isSystemCore
              ? SYSTEM_CORE_DOOR_POS.y
              : this.isGenesisChamber
                ? GENESIS_CHAMBER_DOOR_POS.y
                : lvl.doorPos.y;
    const doorSize = this.getDoorSize();
    this.door = this.add
      .image(doorX, doorY, this.getClosedDoorTexture())
      .setDisplaySize(doorSize.width, doorSize.height)
      .setInteractive({ useHandCursor: true });

    // [LANDMARK: OBJECT_SPAWN]
    const regularPuzzles = lvl.objects.filter((o) => o.kind === 'puzzle' && !o.isSecret);
    const picked = this.isAccessHall ? pickAccessHallSpawns(regularPuzzles.length) : null;
    let regularIdx = 0;
    let puzzleSlotIdx = 0;

    lvl.objects.forEach((obj) => {
      let spawnX = obj.x;
      let spawnY = obj.y;
      let boxW = obj.width;
      let boxH = obj.height;
      let interactPos = { x: spawnX, y: spawnY + obj.height / 2 + 22 };
      let slot: WallSlot | undefined;
      let showLabel = !obj.isSecret;

      if (this.isAccessHall) {
        if (obj.kind === 'story') {
          spawnX = ACCESS_HALL_BOOKSHELF_SLOT.x;
          spawnY = ACCESS_HALL_BOOKSHELF_SLOT.y;
          boxW = ACCESS_HALL_BOOKSHELF_SLOT.width;
          boxH = ACCESS_HALL_BOOKSHELF_SLOT.height;
          interactPos = {
            x: ACCESS_HALL_BOOKSHELF_SLOT.interactX,
            y: ACCESS_HALL_BOOKSHELF_SLOT.interactY,
          };
          showLabel = false;
        } else if (obj.kind === 'puzzle' && obj.isSecret) {
          spawnX = ACCESS_HALL_SECRET_SLOT.x;
          spawnY = ACCESS_HALL_SECRET_SLOT.y;
          boxW = ACCESS_HALL_SECRET_SLOT.width;
          boxH = ACCESS_HALL_SECRET_SLOT.height;
          interactPos = {
            x: ACCESS_HALL_SECRET_SLOT.interactX,
            y: ACCESS_HALL_SECRET_SLOT.interactY,
          };
        } else if (obj.kind === 'puzzle') {
          const fixedSlot =
            ACCESS_HALL_PUZZLE_SLOTS[puzzleSlotIdx % ACCESS_HALL_PUZZLE_SLOTS.length];
          puzzleSlotIdx++;
          spawnX = fixedSlot.x;
          spawnY = fixedSlot.y;
          boxW = fixedSlot.width;
          boxH = fixedSlot.height;
          interactPos = { x: fixedSlot.interactX, y: fixedSlot.interactY };
          showLabel = false;

          if (picked) {
            slot = picked.computers[regularIdx++];
            if (slot) this.hallSpawns.set(obj.puzzle?.id ?? obj.label, slot);
          }
        }
      } else if (this.isSignalVault) {
        if (obj.kind === 'story') {
          spawnX = SIGNAL_VAULT_BOOKSHELF_SLOT.x;
          spawnY = SIGNAL_VAULT_BOOKSHELF_SLOT.y;
          boxW = SIGNAL_VAULT_BOOKSHELF_SLOT.width;
          boxH = SIGNAL_VAULT_BOOKSHELF_SLOT.height;
          interactPos = {
            x: SIGNAL_VAULT_BOOKSHELF_SLOT.interactX,
            y: SIGNAL_VAULT_BOOKSHELF_SLOT.interactY,
          };
          showLabel = false;
        } else if (obj.kind === 'puzzle' && obj.isSecret) {
          spawnX = SIGNAL_VAULT_SECRET_SLOT.x;
          spawnY = SIGNAL_VAULT_SECRET_SLOT.y;
          boxW = SIGNAL_VAULT_SECRET_SLOT.width;
          boxH = SIGNAL_VAULT_SECRET_SLOT.height;
          interactPos = {
            x: SIGNAL_VAULT_SECRET_SLOT.interactX,
            y: SIGNAL_VAULT_SECRET_SLOT.interactY,
          };
        } else if (obj.kind === 'puzzle') {
          const fixedSlot =
            SIGNAL_VAULT_PUZZLE_SLOTS[puzzleSlotIdx % SIGNAL_VAULT_PUZZLE_SLOTS.length];
          puzzleSlotIdx++;
          spawnX = fixedSlot.x;
          spawnY = fixedSlot.y;
          boxW = fixedSlot.width;
          boxH = fixedSlot.height;
          interactPos = { x: fixedSlot.interactX, y: fixedSlot.interactY };
          showLabel = false;
        }
      } else if (this.isNeuralResearch) {
        if (obj.kind === 'story') {
          spawnX = NEURAL_RESEARCH_BOOKSHELF_SLOT.x;
          spawnY = NEURAL_RESEARCH_BOOKSHELF_SLOT.y;
          boxW = NEURAL_RESEARCH_BOOKSHELF_SLOT.width;
          boxH = NEURAL_RESEARCH_BOOKSHELF_SLOT.height;
          interactPos = {
            x: NEURAL_RESEARCH_BOOKSHELF_SLOT.interactX,
            y: NEURAL_RESEARCH_BOOKSHELF_SLOT.interactY,
          };
          showLabel = false;
        } else if (obj.kind === 'puzzle' && obj.isSecret) {
          spawnX = NEURAL_RESEARCH_SECRET_SLOT.x;
          spawnY = NEURAL_RESEARCH_SECRET_SLOT.y;
          boxW = NEURAL_RESEARCH_SECRET_SLOT.width;
          boxH = NEURAL_RESEARCH_SECRET_SLOT.height;
          interactPos = {
            x: NEURAL_RESEARCH_SECRET_SLOT.interactX,
            y: NEURAL_RESEARCH_SECRET_SLOT.interactY,
          };
        } else if (obj.kind === 'puzzle') {
          const fixedSlot =
            NEURAL_RESEARCH_PUZZLE_SLOTS[puzzleSlotIdx % NEURAL_RESEARCH_PUZZLE_SLOTS.length];
          puzzleSlotIdx++;
          spawnX = fixedSlot.x;
          spawnY = fixedSlot.y;
          boxW = fixedSlot.width;
          boxH = fixedSlot.height;
          interactPos = { x: fixedSlot.interactX, y: fixedSlot.interactY };
          showLabel = false;
        }
      } else if (this.isTheArchive) {
        if (obj.kind === 'story') {
          spawnX = THE_ARCHIVE_BOOKSHELF_SLOT.x;
          spawnY = THE_ARCHIVE_BOOKSHELF_SLOT.y;
          boxW = THE_ARCHIVE_BOOKSHELF_SLOT.width;
          boxH = THE_ARCHIVE_BOOKSHELF_SLOT.height;
          interactPos = {
            x: THE_ARCHIVE_BOOKSHELF_SLOT.interactX,
            y: THE_ARCHIVE_BOOKSHELF_SLOT.interactY,
          };
          showLabel = false;
        } else if (obj.kind === 'puzzle' && obj.isSecret) {
          spawnX = THE_ARCHIVE_SECRET_SLOT.x;
          spawnY = THE_ARCHIVE_SECRET_SLOT.y;
          boxW = THE_ARCHIVE_SECRET_SLOT.width;
          boxH = THE_ARCHIVE_SECRET_SLOT.height;
          interactPos = {
            x: THE_ARCHIVE_SECRET_SLOT.interactX,
            y: THE_ARCHIVE_SECRET_SLOT.interactY,
          };
        } else if (obj.kind === 'puzzle') {
          const fixedSlot =
            THE_ARCHIVE_PUZZLE_SLOTS[puzzleSlotIdx % THE_ARCHIVE_PUZZLE_SLOTS.length];
          puzzleSlotIdx++;
          spawnX = fixedSlot.x;
          spawnY = fixedSlot.y;
          boxW = fixedSlot.width;
          boxH = fixedSlot.height;
          interactPos = { x: fixedSlot.interactX, y: fixedSlot.interactY };
          showLabel = false;
        }
      } else if (this.isSystemCore) {
        if (obj.kind === 'story') {
          spawnX = SYSTEM_CORE_BOOKSHELF_SLOT.x;
          spawnY = SYSTEM_CORE_BOOKSHELF_SLOT.y;
          boxW = SYSTEM_CORE_BOOKSHELF_SLOT.width;
          boxH = SYSTEM_CORE_BOOKSHELF_SLOT.height;
          interactPos = {
            x: SYSTEM_CORE_BOOKSHELF_SLOT.interactX,
            y: SYSTEM_CORE_BOOKSHELF_SLOT.interactY,
          };
          showLabel = false;
        } else if (obj.kind === 'puzzle' && obj.isSecret) {
          spawnX = SYSTEM_CORE_SECRET_SLOT.x;
          spawnY = SYSTEM_CORE_SECRET_SLOT.y;
          boxW = SYSTEM_CORE_SECRET_SLOT.width;
          boxH = SYSTEM_CORE_SECRET_SLOT.height;
          interactPos = {
            x: SYSTEM_CORE_SECRET_SLOT.interactX,
            y: SYSTEM_CORE_SECRET_SLOT.interactY,
          };
        } else if (obj.kind === 'puzzle') {
          const fixedSlot =
            SYSTEM_CORE_PUZZLE_SLOTS[puzzleSlotIdx % SYSTEM_CORE_PUZZLE_SLOTS.length];
          puzzleSlotIdx++;
          spawnX = fixedSlot.x;
          spawnY = fixedSlot.y;
          boxW = fixedSlot.width;
          boxH = fixedSlot.height;
          interactPos = { x: fixedSlot.interactX, y: fixedSlot.interactY };
          showLabel = false;
        }
      } else if (this.isGenesisChamber) {
        if (obj.kind === 'story') {
          spawnX = GENESIS_CHAMBER_BOOKSHELF_SLOT.x;
          spawnY = GENESIS_CHAMBER_BOOKSHELF_SLOT.y;
          boxW = GENESIS_CHAMBER_BOOKSHELF_SLOT.width;
          boxH = GENESIS_CHAMBER_BOOKSHELF_SLOT.height;
          interactPos = {
            x: GENESIS_CHAMBER_BOOKSHELF_SLOT.interactX,
            y: GENESIS_CHAMBER_BOOKSHELF_SLOT.interactY,
          };
          showLabel = false;
        } else if (obj.kind === 'puzzle' && obj.isSecret) {
          spawnX = GENESIS_CHAMBER_SECRET_SLOT.x;
          spawnY = GENESIS_CHAMBER_SECRET_SLOT.y;
          boxW = GENESIS_CHAMBER_SECRET_SLOT.width;
          boxH = GENESIS_CHAMBER_SECRET_SLOT.height;
          interactPos = {
            x: GENESIS_CHAMBER_SECRET_SLOT.interactX,
            y: GENESIS_CHAMBER_SECRET_SLOT.interactY,
          };
        } else if (obj.kind === 'puzzle') {
          const fixedSlot =
            GENESIS_CHAMBER_PUZZLE_SLOTS[puzzleSlotIdx % GENESIS_CHAMBER_PUZZLE_SLOTS.length];
          puzzleSlotIdx++;
          spawnX = fixedSlot.x;
          spawnY = fixedSlot.y;
          boxW = fixedSlot.width;
          boxH = fixedSlot.height;
          interactPos = { x: fixedSlot.interactX, y: fixedSlot.interactY };
          showLabel = false;
        }
      } else if (picked && obj.kind === 'puzzle') {
        slot = obj.isSecret ? picked.secret : picked.computers[regularIdx++];
        if (slot) {
          spawnX = slot.x;
          spawnY = slot.y;
          this.hallSpawns.set(obj.puzzle?.id ?? obj.label, slot);
        }
      }

      const hallTint = obj.isSecret
        ? SECRET_COLOR
        : obj.kind === 'story'
          ? 0x38bdf8
          : 0x22c55e;
      const hallFillAlpha = obj.isSecret ? 0.16 : 0.24;
      const hallStrokeAlpha = 0.85;

      const objView = this.hasFixedRoomLayout
        ? this.add
            .rectangle(spawnX, spawnY, boxW, boxH, hallTint, hallFillAlpha)
            .setStrokeStyle(1.5, hallTint, hallStrokeAlpha)
            .setInteractive({ useHandCursor: true })
        : obj.kind === 'puzzle'
          ? this.add
              .image(spawnX, spawnY, 'puzzle-comp')
              .setDisplaySize(obj.width, obj.height)
              .setAlpha(obj.isSecret ? 0.18 : 1)
              .setInteractive({ useHandCursor: true })
          : this.add
              .rectangle(spawnX, spawnY, obj.width, obj.height, obj.color, obj.isSecret ? 0.18 : 1)
              .setInteractive({ useHandCursor: true });

      if (this.hasFixedRoomLayout && objView instanceof Phaser.GameObjects.Rectangle) {
        this.accessHallHitboxes.push({
          rect: objView,
          baseColor: hallTint,
          fillAlpha: hallFillAlpha,
          strokeAlpha: hallStrokeAlpha,
        });
      }

      if (showLabel) {
        this.add.text(spawnX - boxW / 2 - 4, spawnY - boxH / 2 - 18, obj.label, {
          fontSize: '11px',
          color: '#e2e8f0',
        });
      }

      objView.on('pointerdown', () => {
        if (this.isOverlayOpen) return;
        this.targetPos = this.hasFixedRoomLayout
          ? this.clampToRoom(interactPos.x, interactPos.y)
          : slot
            ? getWallInteractPos(slot)
            : { x: spawnX, y: spawnY + obj.height / 2 + 22 };
        this.pendingAction = () => {
          if (obj.kind === 'story' && obj.dialogue) {
            this.startDialogue(obj.dialogue);
          } else if (obj.kind === 'puzzle' && obj.puzzle) {
            if (this.solvedIds.has(obj.puzzle.id)) {
              this.updateHUD('Already solved!');
              return;
            }

            if (this.masterKey?.isEnabled()) {
              const answer = this.masterKey.formatAnswer(obj.puzzle) ?? getPuzzleAnswer(obj.puzzle);
              const pts =
                (obj.puzzle as unknown as { points?: number; reward?: number }).points ??
                (obj.puzzle as unknown as { points?: number; reward?: number }).reward ??
                100;
              this.applyPuzzleSolved(obj, objView, pts);
              if (answer) {
                this.updateHUD(`MASTER KEY: Solved (${obj.label}) — Answer: ${answer}`);
              }
              return;
            }

            this.openPuzzleModal(obj.puzzle, (pts) => {
              this.applyPuzzleSolved(obj, objView, pts);
            });
          }
        };
      });
    });

    // [LANDMARK: PLAYER_SPAWN]
    createPlayerAnimations(this);
    const startX = this.isAccessHall
      ? ACCESS_HALL_PLAYER_START.x
      : this.isSignalVault
        ? SIGNAL_VAULT_PLAYER_START.x
        : this.isNeuralResearch
          ? NEURAL_RESEARCH_PLAYER_START.x
          : this.isTheArchive
            ? THE_ARCHIVE_PLAYER_START.x
            : this.isSystemCore
              ? SYSTEM_CORE_PLAYER_START.x
              : this.isGenesisChamber
                ? GENESIS_CHAMBER_PLAYER_START.x
                : lvl.playerStart.x;
    const startY = this.isAccessHall
      ? ACCESS_HALL_PLAYER_START.y
      : this.isSignalVault
        ? SIGNAL_VAULT_PLAYER_START.y
        : this.isNeuralResearch
          ? NEURAL_RESEARCH_PLAYER_START.y
          : this.isTheArchive
            ? THE_ARCHIVE_PLAYER_START.y
            : this.isSystemCore
              ? SYSTEM_CORE_PLAYER_START.y
              : this.isGenesisChamber
                ? GENESIS_CHAMBER_PLAYER_START.y
                : lvl.playerStart.y;
    this.player = this.add
      .sprite(startX, startY, 'player-front-idle')
      .setDisplaySize(36, 36);
    this.player.play(getPlayerIdleAnim(this.facing));

    this.buildDialogueUI();

    this.masterKey = mountMasterKey({
      onJumpNextRoom: () => {
        if (this.level.endingChoice) {
          this.openEndingChoice();
          return;
        }
        if (this.levelIndex + 1 < ALL_LEVELS.length) {
          this.scene.restart({
            levelIndex: this.levelIndex + 1,
            score: this.score,
            secretsFound: this.secretsFound,
            startTime: this.startTime,
            playerName: this.playerName,
          });
        }
      },
    });
    this.applyDevSettings();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'F9') {
        event.preventDefault();
        this.toggleWalkableRects();
      }
    };
    this.input.keyboard?.on('keydown', onKeyDown);

    this.isOverlayOpen = true;
    mountLevelTitleCard({
      levelNumber: lvl.id,
      levelName: lvl.name,
      unlockDelayMs: 1500,
      onDismiss: () => {
        this.isOverlayOpen = false;
        if (lvl.introDialogue.length > 0) {
          this.startDialogue(lvl.introDialogue);
        }
      },
    });

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.input.keyboard?.off('keydown', onKeyDown);
      cleanupSystemCoreCatMonster(this.systemCoreCatMonsterRefs);
      unmountKatinatorRiddleModal();
      unmountLevelTitleCard();
      unmountPuzzleModal();
      unmountGameCompleteModal();
      this.walkableOverlay?.destroy();
      this.masterKey?.destroy();
      unmountMasterKey();
    });

    // Floor click-to-move
    this.input.on(
      'pointerdown',
      (pointer: Phaser.Input.Pointer, currentlyOver: Phaser.GameObjects.GameObject[]) => {
        if (this.isOverlayOpen) {
          if (this.dialogueGroup.visible) this.advanceDialogue();
          return;
        }
        if (currentlyOver.length > 0) return;

        const clampedX = Phaser.Math.Clamp(pointer.x, 40, 600);
        const clampedY = Phaser.Math.Clamp(pointer.y, 44, 315);
        this.targetPos = this.hasFixedRoomLayout
          ? this.clampToRoom(clampedX, clampedY)
          : { x: clampedX, y: clampedY };
        this.pendingAction = null;
      }
    );

    // Door click
    this.door.on('pointerdown', () => {
      if (this.isOverlayOpen) return;
      this.targetPos = this.isAccessHall
        ? { ...ACCESS_HALL_DOOR_STOP }
        : this.isSignalVault
          ? { ...SIGNAL_VAULT_DOOR_STOP }
          : this.isNeuralResearch
            ? { ...NEURAL_RESEARCH_DOOR_STOP }
            : this.isTheArchive
              ? { ...THE_ARCHIVE_DOOR_STOP }
              : this.isSystemCore
                ? { ...SYSTEM_CORE_DOOR_STOP }
                : this.isGenesisChamber
                  ? { ...GENESIS_CHAMBER_DOOR_STOP }
                  : { x: lvl.doorPos.x - 42, y: lvl.doorPos.y };
      this.pendingAction = () => this.tryDoor();
    });
  }

  // [LANDMARK: MOVEMENT_LOOP]
  update(_time: number, delta: number) {
    if (!this.gameFinished) {
      this.timerText.setText(`Time: ${formatTime(Date.now() - this.startTime)}`);
    }

    if (this.isOverlayOpen || !this.targetPos) return;
    const speed = 190 * (delta / 1000);
    const dx = this.targetPos.x - this.player.x;
    const dy = this.targetPos.y - this.player.y;
    const dist = Math.hypot(dx, dy);

    if (dist <= speed) {
      const clampedX =
        !this.hasFixedRoomLayout || this.isWalkableRoom(this.targetPos.x, this.player.y)
          ? this.targetPos.x
          : this.player.x;
      const clampedY =
        !this.hasFixedRoomLayout || this.isWalkableRoom(clampedX, this.targetPos.y)
          ? this.targetPos.y
          : this.player.y;
      this.player.setPosition(clampedX, clampedY);
      this.targetPos = null;
      this.player.setFlipX(false);
      const idleAnim = getPlayerIdleAnim(this.facing);
      if (this.player.anims.currentAnim?.key !== idleAnim) {
        this.player.play(idleAnim);
      }
      if (this.pendingAction) {
        const fn = this.pendingAction;
        this.pendingAction = null;
        fn();
      }
    } else {
      const stepX = (dx / dist) * speed;
      const stepY = (dy / dist) * speed;
      const nextX = this.player.x + stepX;
      const nextY = this.player.y + stepY;

      let moved = false;
      if (!this.hasFixedRoomLayout || this.isWalkableRoom(nextX, this.player.y)) {
        this.player.x = nextX;
        moved = true;
      }
      if (!this.hasFixedRoomLayout || this.isWalkableRoom(this.player.x, nextY)) {
        this.player.y = nextY;
        moved = true;
      }

      if (!moved) {
        this.targetPos = null;
        this.pendingAction = null;
        this.player.setFlipX(false);
        const idleAnim = getPlayerIdleAnim(this.facing);
        if (this.player.anims.currentAnim?.key !== idleAnim) {
          this.player.play(idleAnim);
        }
        return;
      }

      this.player.setFlipX(false);

      if (Math.abs(dx) > Math.abs(dy)) {
        this.facing = dx < 0 ? 'left' : 'right';
      } else {
        this.facing = dy < 0 ? 'up' : 'down';
      }

      const moveAnim = getPlayerMoveAnim(this.facing);
      if (this.player.anims.currentAnim?.key !== moveAnim) {
        this.player.play(moveAnim);
      }
    }
  }

  private playDoorOpenAnimation(onDone: () => void) {
    if (this.doorOpened) {
      onDone();
      return;
    }
    if (this.doorOpening) return;

    this.doorOpening = true;
    this.isOverlayOpen = true;
    const doorSize = this.getDoorSize();
    const targetScaleX = this.door.scaleX;

    this.tweens.add({
      targets: this.door,
      scaleX: targetScaleX * 0.45,
      duration: 180,
      ease: 'Quad.easeIn',
      onComplete: () => {
        this.door
          .setTexture(this.getOpenDoorTexture())
          .clearTint()
          .setDisplaySize(doorSize.width, doorSize.height);
        this.tweens.add({
          targets: this.door,
          scaleX: this.door.scaleX,
          duration: 240,
          ease: 'Back.easeOut',
          onComplete: () => {
            this.doorOpened = true;
            this.doorOpening = false;
            this.isOverlayOpen = false;
            onDone();
          },
        });
      },
    });
  }

  private tryDoor() {
    const need = REQUIRED_KEYS_PER_ROOM;
    if (!this.masterKey?.isEnabled() && this.keys < need) {
      this.startDialogue([
        {
          speaker: this.playerName || 'Subject',
          text: `Locked. I have ${this.keys}/${need} keys. I need at least ${need} keys to open this door.`,
          portraitColor: 0xfacc15,
        },
      ]);
      return;
    }

    if (
      tryInterceptSystemCoreDoor({
        scene: this,
        isSystemCore: this.isSystemCore,
        door: this.door,
        state: this.systemCoreDoorIntercept,
        refs: this.systemCoreCatMonsterRefs,
        startDialogue: (lines, onComplete) => this.startDialogue(lines, onComplete),
        setOverlayOpen: (open) => {
          this.isOverlayOpen = open;
        },
        onRiddleSolved: (pointsEarned) => {
          this.score += pointsEarned;
          if (!this.doorOpened) this.door.setTint(0x86efac);
          this.updateHUD(`KATINATOR DEFEATED! +${pointsEarned} pts! Click the door to enter.`);
        },
      })
    ) {
      return;
    }

    this.playDoorOpenAnimation(() => {
      if (this.level.endingChoice) {
        this.openEndingChoice();
        return;
      }

      if (this.levelIndex + 1 < ALL_LEVELS.length) {
        this.scene.restart({
          levelIndex: this.levelIndex + 1,
          score: this.score,
          secretsFound: this.secretsFound,
          startTime: this.startTime,
          playerName: this.playerName,
        });
      }
    });
  }

  private buildDialogueUI() {
    const bg = this.add
      .rectangle(320, 304, 600, 104, 0x000000, 0.96)
      .setStrokeStyle(1, 0xcbd5e1);

    const bottomMask = this.add.rectangle(320, 356, 598, 4, 0x000000, 1);

    this.nameBoxBg = this.add
      .rectangle(54, 252, 92, 26, 0x000000, 1)
      .setStrokeStyle(1, 0xcbd5e1)
      .setOrigin(0, 0.5);

    this.dialogueName = this.add
      .text(64, 252, '', {
        fontFamily: '"Courier New", Courier, monospace',
        fontSize: '13px',
        color: '#f8fafc',
      })
      .setOrigin(0, 0.5);

    this.dialogueBody = this.add.text(54, 276, '', {
      fontFamily: '"Courier New", Courier, monospace',
      fontSize: '13px',
      color: '#e2e8f0',
      lineSpacing: 5,
      wordWrap: { width: 530 },
    });

    const nextHint = this.add
      .text(320, 344, 'CLICK TO CONTINUE', {
        fontFamily: '"Courier New", Courier, monospace',
        fontSize: '9px',
        color: '#64748b',
      })
      .setOrigin(0.5, 0.5);

    this.dialogueGroup = this.add
      .container(0, 0, [bg, bottomMask, this.nameBoxBg, this.dialogueName, this.dialogueBody, nextHint])
      .setDepth(100)
      .setVisible(false);
  }

  private startDialogue(lines: DialogueLine[], onComplete?: () => void) {
    this.dialogueQueue = [...lines];
    this.dialogueOnComplete = onComplete ?? null;
    this.isOverlayOpen = true;
    this.dialogueGroup.setVisible(true);
    this.showNextLine();
  }

  private showNextLine() {
    const line = this.dialogueQueue.shift();
    if (!line) {
      this.dialogueGroup.setVisible(false);
      this.isOverlayOpen = false;
      const done = this.dialogueOnComplete;
      this.dialogueOnComplete = null;
      if (done) done();
      return;
    }

    const speaker = line.speaker === 'You' ? this.playerName || 'Subject' : line.speaker;
    this.dialogueName.setText(speaker.toUpperCase());
    this.nameBoxBg.width = Math.max(76, this.dialogueName.width + 20);

    this.currentFullText = line.text.replace(/\{player\}/g, this.playerName || 'Subject');
    this.dialogueBody.setText('');
    this.isTyping = true;

    let i = 0;
    this.typeTimer?.remove();
    this.typeTimer = this.time.addEvent({
      delay: 20,
      repeat: this.currentFullText.length - 1,
      callback: () => {
        i++;
        this.dialogueBody.setText(this.currentFullText.slice(0, i));
        if (i >= this.currentFullText.length) this.isTyping = false;
      },
    });
  }

  private advanceDialogue() {
    if (this.isTyping) {
      this.typeTimer?.remove();
      this.dialogueBody.setText(this.currentFullText);
      this.isTyping = false;
      return;
    }
    this.showNextLine();
  }

  private openPuzzleModal(puzzle: PuzzleData, onSolved: (earnedPoints: number) => void) {
    this.isOverlayOpen = true;
    this.masterKey?.formatAnswer(puzzle);
    openPuzzleModalUI({
      puzzle,
      onClose: () => {
        this.isOverlayOpen = false;
      },
      onSolved: (earned) => {
        this.isOverlayOpen = false;
        onSolved(earned);
      },
    });
  }

  private openEndingChoice() {
    const choice = this.level.endingChoice!;
    this.isOverlayOpen = true;

    const overlay = document.createElement('div');
    overlay.style.cssText = `
      position: fixed; inset: 0; background: rgba(0,0,0,0.78);
      display: flex; align-items: center; justify-content: center;
      z-index: 9999; font-family: monospace;
    `;
    overlay.innerHTML = `
      <div style="background:#0f172a; border:3px solid #e11d48; border-radius:8px; padding:22px; width:400px; color:#f8fafc;">
        <div style="color:#fb7185; font-weight:bold; margin-bottom:10px;">${choice.title}</div>
        <div style="margin-bottom:16px; line-height:1.4;">${choice.prompt}</div>
        <div style="display:flex; flex-direction:column; gap:10px;">
          <button id="opt-a" style="padding:10px; background:#0f766e; color:#fff; border:none; border-radius:4px; cursor:pointer; text-align:left;">A: ${choice.optionA.label}</button>
          <button id="opt-b" style="padding:10px; background:#334155; color:#fff; border:none; border-radius:4px; cursor:pointer; text-align:left;">B: ${choice.optionB.label}</button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    const pick = (label: string, lines: DialogueLine[]) => {
      overlay.remove();
      this.gameFinished = true;
      const finalTime = formatTime(Date.now() - this.startTime);
      this.startDialogue(lines, () => {
        this.updateHUD(`GAME COMPLETE! Final Score: ${this.score} | Time: ${finalTime}`);
        this.isOverlayOpen = true;
        openGameCompleteModal({
          playerName: this.playerName || 'Subject',
          score: this.score,
          timeText: finalTime,
          secretsFound: this.secretsFound,
          endingLabel: label,
          onReplay: () => {
            this.scene.restart({
              levelIndex: 0,
              score: 0,
              secretsFound: 0,
              startTime: Date.now(),
              playerName: this.playerName,
            });
          },
          onExitToMenu: () => {
            this.scene.start('StartMenuScene');
          },
        });
      });
    };

    overlay
      .querySelector('#opt-a')
      ?.addEventListener('click', () => pick(choice.optionA.label, choice.optionA.dialogue));
    overlay
      .querySelector('#opt-b')
      ?.addEventListener('click', () => pick(choice.optionB.label, choice.optionB.dialogue));
  }

  private updateHUD(msg: string) {
    this.statusText.setText(
      `Score: ${this.score} | Keys: ${this.keys}/${REQUIRED_KEYS_PER_ROOM} | ${msg}`
    );
  }
}

new Phaser.Game({
  type: Phaser.AUTO,
  width: 640,
  height: 360,
  backgroundColor: '#000000',
  transparent: true,
  parent: 'app',
  pixelArt: true,
  scene: [StartMenuScene, CutsceneScene, LabRoomScene],
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
});