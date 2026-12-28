import Phaser from 'phaser';
import { ALL_LEVELS } from './game/levels';
import { audioSettings, openOptionsMenu } from './game/optionsMenu';
import type { DialogueLine, LevelConfig, PuzzleData } from './game/types';
import './style.css';
import { mountMenuOverlay, unmountMenuOverlay } from './game/menuOverlay';
import { mountNamePrompt, unmountNamePrompt } from './game/namePrompt';
import {
  isImageMedia,
  mountCutsceneSequence,
  resolveAssetUrl,
  unmountCutsceneImage,
  type CutsceneSlide,
} from './game/cutsceneMedia';
import { createPlayerAnimations, preloadPlayerSprites } from './game/playerSprite';
import { mountLevelTitleCard, unmountLevelTitleCard } from './game/levelTitleCard';
type StageMode = 'menu' | 'cutscene' | 'gameplay';
import { openPuzzleModalUI, unmountPuzzleModal } from './game/puzzleModal';

const INTRO_SLIDES: CutsceneSlide[] = [
  {
    src: 'assets/cutscenes/scene1.jpg',
    durationMs: 8500,
    caption:
      'Kat vanished from the lab, {player}. The security logs went dark—and something is still watching from the vents.',
  },
  {
    src: 'assets/cutscenes/scene2.jpg',
    durationMs: 5000,
    caption: 'Every door in the facility was sealed from the inside.',
  },
  {
    src: 'assets/cutscenes/scene3.jpg',
    durationMs: 5000,
    caption: 'Scraps of notes and blinking eyes were all that remained.',
  },
  {
    src: 'assets/cutscenes/scene4.jpg',
    durationMs: 5000,
    caption: 'Find the keys, solve what they left behind.',
  },
  {
    src: 'assets/cutscenes/scene5.jpg',
    durationMs: 5000,
    caption: 'Time to step into Room 1.',
  },
];

function formatTime(ms: number): string {
  const totalSec = Math.floor(ms / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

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
    if (data.nextScene) this.nextScene = data.nextScene;
    if (data.nextData) this.nextData = data.nextData;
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
  private startTime = 0;
  private playerName = 'Subject';
  private gameFinished = false;

  private player!: Phaser.GameObjects.Sprite;
  private door!: Phaser.GameObjects.Rectangle;
  private statusText!: Phaser.GameObjects.Text;
  private timerText!: Phaser.GameObjects.Text;

  private targetPos: { x: number; y: number } | null = null;
  private pendingAction: (() => void) | null = null;

  private keys = 0;
  private isOverlayOpen = false;
  private solvedIds = new Set<string>();

  // Visual Novel UI
  private dialogueGroup!: Phaser.GameObjects.Container;
  private dialogueName!: Phaser.GameObjects.Text;
  private dialogueBody!: Phaser.GameObjects.Text;
  private portraitBox!: Phaser.GameObjects.Rectangle;
  private dialogueQueue: DialogueLine[] = [];
  private dialogueOnComplete: (() => void) | null = null;
  private isTyping = false;
  private currentFullText = '';
  private typeTimer?: Phaser.Time.TimerEvent;

  constructor() {
    super('LabRoomScene');
  }

  init(data: { levelIndex?: number; score?: number; startTime?: number; playerName?: string }) {
    this.levelIndex = data.levelIndex ?? 0;
    this.score = data.score ?? 0;
    this.startTime = data.startTime ?? Date.now();
    this.playerName =
      data.playerName?.trim() || localStorage.getItem('kat_player_name') || 'Subject';
    this.gameFinished = false;
    this.keys = 0;
    this.isOverlayOpen = false;
    this.targetPos = null;
    this.pendingAction = null;
    this.solvedIds.clear();
  }

  preload() {
    preloadPlayerSprites(this);
    this.load.image('puzzle-comp', resolveAssetUrl('assets/objects/puzzle-comp.jpg'));
  }

  private get level(): LevelConfig {
    return ALL_LEVELS[this.levelIndex];
  }

  create() {
    unmountNamePrompt();
    unmountMenuOverlay();
    setStageMode('gameplay');

    const lvl = this.level;
    this.sound.mute = audioSettings.muted;
    this.sound.volume = audioSettings.volume / 100;

    // Floor & title
    this.add.rectangle(320, 180, 600, 320, lvl.floorColor).setStrokeStyle(4, 0x4b5563);
    this.add.text(32, 26, lvl.name, { fontSize: '14px', color: '#e2e8f0', fontStyle: 'bold' });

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
        },
        onSelectLevel: (idx) => {
          this.scene.restart({
            levelIndex: idx,
            score: this.score,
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

    // Exit door (red -> green when keys >= requiredKeys)
    this.door = this.add
      .rectangle(lvl.doorPos.x, lvl.doorPos.y, 28, 72, 0xef4444)
      .setInteractive({ useHandCursor: true });
    this.add.text(lvl.doorPos.x - 42, lvl.doorPos.y - 52, lvl.id === 6 ? 'Finish' : 'Next Room', {
      fontSize: '11px',
      color: '#fca5a5',
    });

    // Spawn room objects from the level file
    lvl.objects.forEach((obj) => {
      const rect =
      obj.kind === 'puzzle'
        ? this.add
            .image(obj.x, obj.y, 'puzzle-comp')
            .setDisplaySize(obj.width, obj.height)
            .setAlpha(obj.isSecret ? 0.18 : 1)
            .setInteractive({ useHandCursor: true })
        : this.add
            .rectangle(obj.x, obj.y, obj.width, obj.height, obj.color, obj.isSecret ? 0.18 : 1)
            .setInteractive({ useHandCursor: true });

      if (!obj.isSecret) {
        this.add.text(obj.x - obj.width / 2 - 4, obj.y - obj.height / 2 - 18, obj.label, {
          fontSize: '11px',
          color: '#e2e8f0',
        });
      }

      rect.on('pointerdown', () => {
        if (this.isOverlayOpen) return;
        this.targetPos = { x: obj.x, y: obj.y + obj.height / 2 + 22 };
        this.pendingAction = () => {
          if (obj.kind === 'story' && obj.dialogue) {
            this.startDialogue(obj.dialogue);
          } else if (obj.kind === 'puzzle' && obj.puzzle) {
            if (this.solvedIds.has(obj.puzzle.id)) {
              this.updateHUD('Already solved!');
              return;
            }
            this.openPuzzleModal(obj.puzzle, (pts) => {
              this.solvedIds.add(obj.puzzle!.id);
              this.score += pts;
              if (rect instanceof Phaser.GameObjects.Image) {
                rect.setAlpha(1).setTint(obj.isSecret ? 0xf59e0b : 0x22c55e);
              } else {
                rect.setAlpha(1).setFillStyle(obj.isSecret ? 0xf59e0b : 0x22c55e);
              }

              if (obj.grantsKey) {
                this.keys++;
              }

              const secretMsg = obj.isSecret ? 'SECRET FOUND! ' : '';
              if (this.keys >= lvl.requiredKeys) {
                this.door.setFillStyle(0x22c55e);
                this.updateHUD(`${secretMsg}+${pts} pts! Door unlocked (${this.keys}/${lvl.requiredKeys} keys).`);
              } else {
                this.updateHUD(`${secretMsg}+${pts} pts! Got 1 key (${this.keys}/${lvl.requiredKeys}).`);
              }
            });
          }
        };
      });
    });

    // Player sprite
    createPlayerAnimations(this);
    this.player = this.add
      .sprite(lvl.playerStart.x, lvl.playerStart.y, 'player-idle-1')
      .setDisplaySize(44, 44);
    this.player.play('player-idle');

    this.buildDialogueUI();
    this.isOverlayOpen = true;
    mountLevelTitleCard({
      levelNumber: lvl.id,
      levelName: lvl.name,
      unlockDelayMs: 2000, // change to 2000 for 2 seconds
      onDismiss: () => {
        this.isOverlayOpen = false;
      },
    });

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      unmountLevelTitleCard();
    });

    // Floor click-to-move
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer, currentlyOver: Phaser.GameObjects.GameObject[]) => {
      if (this.isOverlayOpen) {
        if (this.dialogueGroup.visible) this.advanceDialogue();
        return;
      }
      if (currentlyOver.length > 0) return;

      this.targetPos = {
        x: Phaser.Math.Clamp(pointer.x, 40, 600),
        y: Phaser.Math.Clamp(pointer.y, 44, 315),
      };
      this.pendingAction = null;
    });

    // Door click
    this.door.on('pointerdown', () => {
      if (this.isOverlayOpen) return;
      this.targetPos = { x: lvl.doorPos.x - 42, y: lvl.doorPos.y };
      this.pendingAction = () => this.tryDoor();
    });

    // Opening VN story beat for this level
    if (lvl.introDialogue.length > 0) {
      this.startDialogue(lvl.introDialogue);
    }
  }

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
      this.player.setPosition(this.targetPos.x, this.targetPos.y);
      this.targetPos = null;
      if (this.player.anims.currentAnim?.key !== 'player-idle') {
        this.player.play('player-idle');
      }
      if (this.pendingAction) {
        const fn = this.pendingAction;
        this.pendingAction = null;
        fn();
      }
    } else {
      this.player.x += (dx / dist) * speed;
      this.player.y += (dy / dist) * speed;
      if (Math.abs(dx) > 0.5) {
        this.player.setFlipX(dx < 0);
      }
      if (this.player.anims.currentAnim?.key !== 'player-move') {
        this.player.play('player-move');
      }
    }
  }

  private tryDoor() {
    const need = this.level.requiredKeys;
    if (this.keys < need) {
      this.startDialogue([
        {
          speaker: this.playerName,
          text: `Locked. I have ${this.keys}/${need} keys. I need at least ${need} keys to open this door.`,
          portraitColor: 0xfacc15,
        },
      ]);
      return;
    }

    if (this.level.endingChoice) {
      this.openEndingChoice();
      return;
    }

    if (this.levelIndex + 1 < ALL_LEVELS.length) {
      this.scene.restart({
        levelIndex: this.levelIndex + 1,
        score: this.score,
        startTime: this.startTime,
        playerName: this.playerName,
      });
    }
  }

  private buildDialogueUI() {
    const bg = this.add.rectangle(320, 290, 600, 108, 0x0f172a, 0.94).setStrokeStyle(3, 0x38bdf8);
    this.portraitBox = this.add.rectangle(560, 198, 96, 96, 0x10b981).setStrokeStyle(3, 0xe2e8f0);
    const pText = this.add.text(522, 190, 'PORTRAIT', { fontSize: '12px', color: '#0f172a' });

    this.dialogueName = this.add.text(38, 246, '', { fontSize: '14px', color: '#38bdf8', fontStyle: 'bold' });
    this.dialogueBody = this.add.text(38, 270, '', {
      fontSize: '14px',
      color: '#f8fafc',
      wordWrap: { width: 550 },
    });
    const nextHint = this.add.text(496, 324, 'Click to continue ▾', { fontSize: '11px', color: '#94a3b8' });

    this.dialogueGroup = this.add
      .container(0, 0, [bg, this.portraitBox, pText, this.dialogueName, this.dialogueBody, nextHint])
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

    this.dialogueName.setText(line.speaker === 'You' ? this.playerName : line.speaker);
    if (line.portraitColor) this.portraitBox.setFillStyle(line.portraitColor);

    this.currentFullText = line.text.replace(/\{player\}/g, this.playerName);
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
    let hintUsed = false;

    const overlay = document.createElement('div');
    overlay.style.cssText = `
      position: fixed; inset: 0; background: rgba(0,0,0,0.65);
      display: flex; align-items: center; justify-content: center;
      z-index: 9999; font-family: monospace;
    `;
    overlay.innerHTML = `
      <div style="background:#0f172a; border:3px solid #3b82f6; border-radius:8px; padding:20px; width:380px; color:#f8fafc;">
        <div style="color:#60a5fa; font-weight:bold; margin-bottom:8px;">${puzzle.title}</div>
        <div style="margin-bottom:14px; line-height:1.4;">${puzzle.prompt}</div>
        <input id="p-input" type="text" placeholder="Type answer..." autocomplete="off"
          style="width:100%; box-sizing:border-box; padding:8px; background:#1e293b; color:#fff; border:1px solid #475569; border-radius:4px; margin-bottom:10px;" />
        <div id="p-feedback" style="min-height:18px; font-size:12px; color:#fbbf24; margin-bottom:12px;"></div>
        <div style="display:flex; gap:8px; justify-content:space-between;">
          <button id="p-hint" style="padding:6px 10px; background:#334155; color:#e2e8f0; border:none; border-radius:4px; cursor:pointer;">Hint (-25)</button>
          <div style="display:flex; gap:8px;">
            <button id="p-close" style="padding:6px 10px; background:#475569; color:#fff; border:none; border-radius:4px; cursor:pointer;">Close</button>
            <button id="p-submit" style="padding:6px 12px; background:#2563eb; color:#fff; border:none; border-radius:4px; cursor:pointer; font-weight:bold;">Submit</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    const input = overlay.querySelector('#p-input') as HTMLInputElement;
    const feedback = overlay.querySelector('#p-feedback') as HTMLDivElement;
    input.focus();

    const close = () => {
      overlay.remove();
      this.isOverlayOpen = false;
    };
    const submit = () => {
      if (input.value.trim().toLowerCase() === puzzle.answer.toLowerCase()) {
        const earned = Math.max(0, puzzle.points - (hintUsed ? 25 : 0));
        close();
        onSolved(earned);
      } else {
        feedback.textContent = 'Incorrect. Try again or use a hint.';
      }
    };

    overlay.querySelector('#p-submit')?.addEventListener('click', submit);
    overlay.querySelector('#p-close')?.addEventListener('click', close);
    overlay.querySelector('#p-hint')?.addEventListener('click', () => {
      hintUsed = true;
      feedback.textContent = `Hint: ${puzzle.hint}`;
    });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') submit();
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

    const pick = (lines: DialogueLine[]) => {
      overlay.remove();
      this.gameFinished = true;
      const finalTime = formatTime(Date.now() - this.startTime);
      this.startDialogue(lines, () => {
        this.updateHUD(`GAME COMPLETE! Final Score: ${this.score} | Time: ${finalTime}`);
      });
    };

    overlay.querySelector('#opt-a')?.addEventListener('click', () => pick(choice.optionA.dialogue));
    overlay.querySelector('#opt-b')?.addEventListener('click', () => pick(choice.optionB.dialogue));
  }

  private updateHUD(msg: string) {
    this.statusText.setText(`Score: ${this.score} | Keys: ${this.keys}/${this.level.requiredKeys} | ${msg}`);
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