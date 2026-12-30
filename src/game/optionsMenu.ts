import { ALL_LEVELS } from './levels';

// ============================================================================
// AUDIO SETTINGS
// ============================================================================
export interface AudioSettings {
  muted: boolean;
  volume: number; // 0 - 100
}

export const audioSettings: AudioSettings = {
  muted: false,
  volume: 80,
};

// ============================================================================
// DEV MODE SETTINGS
// Change DEV_MODE_PIN here if you ever want a different 4-digit code.
// ============================================================================
export const DEV_MODE_PIN = '2007';

export interface DevSettings {
  unlocked: boolean;
  masterKey: boolean;
  showHitboxes: boolean;
}

export const devSettings: DevSettings = {
  unlocked: false,
  masterKey: false,
  showHitboxes: true, // matches current tinted hitboxes on Level 1
};

// ============================================================================
// CALLBACKS
// ============================================================================
export interface OptionsMenuCallbacks {
  onClose: () => void;
  onSelectLevel: (levelIndex: number) => void;
  onExitToMenu: () => void;
  onDevChange?: () => void; // optional so existing callers don't break
}

// ============================================================================
// OPTIONS MENU
// ============================================================================
export function openOptionsMenu(callbacks: OptionsMenuCallbacks) {
  closeOptionsMenu();

  const style = document.createElement('style');
  style.id = 'kat-options-style';
  style.textContent = `
    #kat-options-backdrop {
      position: fixed;
      inset: 0;
      z-index: 9999;
      background: rgba(3, 6, 13, 0.78);
      backdrop-filter: blur(3px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
      font-family: Georgia, "Times New Roman", serif;
      color: #f5efe2;
    }

    .kat-opt-panel {
      width: min(92vw, 560px);
      background: rgba(6, 12, 24, 0.94);
      border-top: 2px solid rgba(226, 214, 190, 0.65);
      border-bottom: 2px solid rgba(226, 214, 190, 0.65);
      padding: 26px 28px 24px;
      position: relative;
      box-shadow: 0 18px 48px rgba(0, 0, 0, 0.75);
    }

    .kat-opt-panel::before,
    .kat-opt-panel::after {
      content: "◇";
      position: absolute;
      left: 50%;
      transform: translateX(-50%);
      color: #e6dcc8;
      font-size: 16px;
      line-height: 1;
      text-shadow: 0 0 10px #000;
    }
    .kat-opt-panel::before { top: -9px; }
    .kat-opt-panel::after { bottom: -9px; }

    .kat-opt-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      margin-bottom: 18px;
      padding-bottom: 12px;
      border-bottom: 1px solid rgba(226, 214, 190, 0.25);
    }

    .kat-opt-title {
      font-size: 1.35rem;
      font-weight: 700;
      letter-spacing: 0.24em;
      text-transform: uppercase;
      color: #f5efe2;
      text-shadow: 0 2px 8px rgba(0, 0, 0, 0.9);
    }

    .kat-opt-back {
      position: relative;
      appearance: none;
      background: transparent;
      border: 1px solid rgba(226, 214, 190, 0.45);
      color: #e6dcc8;
      font-family: inherit;
      font-size: 0.85rem;
      font-weight: 700;
      letter-spacing: 0.14em;
      padding: 7px 14px;
      cursor: pointer;
      transition: background 120ms ease, color 120ms ease, border-color 120ms ease;
    }

    .kat-opt-back:hover,
    .kat-opt-back:focus-visible {
      outline: none;
      background: #f3ead8;
      color: #241c12;
      border-color: #9e8762;
    }

    .kat-opt-audio-box {
      border-top: 1px solid rgba(226, 214, 190, 0.35);
      border-bottom: 1px solid rgba(226, 214, 190, 0.35);
      background: rgba(10, 18, 34, 0.72);
      padding: 16px 18px;
      margin-bottom: 16px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .kat-opt-audio-label {
      font-size: 0.8rem;
      font-weight: 700;
      letter-spacing: 0.22em;
      text-transform: uppercase;
      color: #e6dcc8;
    }

    .kat-opt-mute-row {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 0.98rem;
      letter-spacing: 0.08em;
      cursor: pointer;
    }

    .kat-opt-mute-row input {
      width: 16px;
      height: 16px;
      accent-color: #f3ead8;
      cursor: pointer;
    }

    .kat-opt-vol-row {
      display: grid;
      grid-template-columns: auto 1fr auto;
      align-items: center;
      gap: 14px;
      font-size: 0.95rem;
      letter-spacing: 0.08em;
    }

    .kat-opt-slider {
      appearance: none;
      width: 100%;
      height: 4px;
      background: rgba(226, 214, 190, 0.3);
      outline: none;
      cursor: pointer;
    }

    .kat-opt-slider::-webkit-slider-thumb {
      appearance: none;
      width: 16px;
      height: 16px;
      background: #f3ead8;
      border: 1px solid #9e8762;
      cursor: pointer;
    }

    .kat-opt-vol-val {
      min-width: 44px;
      text-align: right;
      font-variant-numeric: tabular-nums;
      color: #e6dcc8;
    }

    .kat-opt-stack {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .kat-opt-btn {
      position: relative;
      appearance: none;
      width: 100%;
      background: transparent;
      border: 2px solid transparent;
      color: #f5efe2;
      font-family: inherit;
      font-size: 1.05rem;
      font-weight: 700;
      letter-spacing: 0.22em;
      text-transform: uppercase;
      text-align: center;
      padding: 14px 42px;
      cursor: pointer;
      text-shadow: 0 2px 8px rgba(0, 0, 0, 0.9);
      transition: background 120ms ease, color 120ms ease, border-color 120ms ease;
    }

    .kat-opt-btn:hover,
    .kat-opt-btn:focus-visible {
      outline: none;
      background: #f3ead8;
      color: #241c12;
      border-color: #9e8762;
      text-shadow: none;
      box-shadow: inset 0 0 0 1px #fffdf7, 0 4px 18px rgba(0, 0, 0, 0.5);
    }

    .kat-opt-btn:hover::before,
    .kat-opt-btn:focus-visible::before {
      content: "❖";
      position: absolute;
      left: 18px;
      top: 50%;
      transform: translateY(-50%);
      color: #5b4628;
      font-size: 1.1rem;
    }

    .kat-opt-btn.danger {
      color: #f3b5a8;
    }

    .kat-opt-btn.danger:hover,
    .kat-opt-btn.danger:focus-visible {
      color: #241c12;
    }

    .kat-opt-subview {
      display: none;
      flex-direction: column;
      gap: 10px;
    }

    .kat-opt-subview.active {
      display: flex;
    }

    .kat-opt-level-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 8px;
    }

    .kat-opt-level-btn {
      appearance: none;
      background: rgba(10, 18, 34, 0.72);
      border: 1px solid rgba(226, 214, 190, 0.35);
      color: #f5efe2;
      font-family: inherit;
      font-size: 0.9rem;
      letter-spacing: 0.1em;
      padding: 12px 10px;
      text-align: left;
      cursor: pointer;
      transition: background 120ms ease, color 120ms ease, border-color 120ms ease;
    }

    .kat-opt-level-btn:hover,
    .kat-opt-level-btn:focus-visible {
      outline: none;
      background: #f3ead8;
      color: #241c12;
      border-color: #9e8762;
    }

    .kat-opt-summary {
      font-size: 0.95rem;
      line-height: 1.65;
      color: #e6dcc8;
      background: rgba(10, 18, 34, 0.72);
      border-top: 1px solid rgba(226, 214, 190, 0.35);
      border-bottom: 1px solid rgba(226, 214, 190, 0.35);
      padding: 14px 16px;
    }

    /* ---------------- DEV MODE STYLES ---------------- */
    .kat-opt-dev-box {
      background: rgba(10, 18, 34, 0.72);
      border-top: 1px solid rgba(226, 214, 190, 0.35);
      border-bottom: 1px solid rgba(226, 214, 190, 0.35);
      padding: 16px 18px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .kat-opt-pin-row {
      display: flex;
      gap: 10px;
      align-items: center;
    }

    .kat-opt-pin-input {
      flex: 1;
      appearance: none;
      background: rgba(4, 8, 16, 0.9);
      border: 1px solid rgba(226, 214, 190, 0.45);
      color: #f5efe2;
      font-family: inherit;
      font-size: 1rem;
      letter-spacing: 0.25em;
      padding: 9px 12px;
      outline: none;
    }

    .kat-opt-pin-input:focus {
      border-color: #f3ead8;
    }

    .kat-opt-dev-error {
      font-size: 0.85rem;
      color: #f3b5a8;
      min-height: 1.1em;
    }

    .kat-opt-dev-toggle {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 10px 12px;
      border: 1px solid rgba(226, 214, 190, 0.25);
      background: rgba(4, 8, 16, 0.45);
      font-size: 0.95rem;
      letter-spacing: 0.1em;
    }

    .kat-opt-toggle-btn {
      appearance: none;
      min-width: 72px;
      padding: 6px 12px;
      font-family: inherit;
      font-size: 0.85rem;
      font-weight: 700;
      letter-spacing: 0.14em;
      cursor: pointer;
      border: 1px solid rgba(226, 214, 190, 0.45);
      background: transparent;
      color: #e6dcc8;
      transition: background 120ms ease, color 120ms ease;
    }

    .kat-opt-toggle-btn.on {
      background: #22c55e;
      color: #052e16;
      border-color: #86efac;
    }
  `;
  document.head.appendChild(style);

  // --------------------------------------------------------------------------
  // BUILD HTML
  // --------------------------------------------------------------------------
  const levelButtonsHtml = ALL_LEVELS.map(
    (lvl, idx) =>
      `<button type="button" class="kat-opt-level-btn" data-level="${idx}">Room ${idx + 1} — ${lvl.name}</button>`
  ).join('');

  const savedSummary = JSON.parse(localStorage.getItem('kat_summary') || '{}');

  const backdrop = document.createElement('div');
  backdrop.id = 'kat-options-backdrop';
  backdrop.innerHTML = `
    <div class="kat-opt-panel" role="dialog" aria-modal="true" aria-label="Options">
      <div class="kat-opt-header">
        <div class="kat-opt-title" id="kat-opt-heading">Options</div>
        <button type="button" class="kat-opt-back" id="kat-opt-back">← Go Back</button>
      </div>

      <!-- MAIN VIEW -->
      <div id="kat-opt-main">
        <div class="kat-opt-audio-box">
          <div class="kat-opt-audio-label">Audio</div>
          <label class="kat-opt-mute-row">
            <input type="checkbox" id="kat-opt-mute" ${audioSettings.muted ? 'checked' : ''} />
            <span>Mute Audio</span>
          </label>
          <div class="kat-opt-vol-row">
            <span>Volume</span>
            <input
              type="range"
              id="kat-opt-volume"
              class="kat-opt-slider"
              min="0"
              max="100"
              value="${audioSettings.volume}"
            />
            <span class="kat-opt-vol-val" id="kat-opt-vol-label">${audioSettings.volume}%</span>
          </div>
        </div>

        <div class="kat-opt-stack">
          <button type="button" class="kat-opt-btn" data-nav="levels">Choose Level</button>
          <button type="button" class="kat-opt-btn" data-nav="summary">Story Summary</button>
          <button type="button" class="kat-opt-btn" data-nav="dev">Dev Mode</button>
          <button type="button" class="kat-opt-btn danger" data-nav="exit">Exit to Menu</button>
        </div>
      </div>

      <!-- CHOOSE LEVEL SUBVIEW -->
      <div id="kat-opt-levels" class="kat-opt-subview">
        <div class="kat-opt-level-grid">${levelButtonsHtml}</div>
      </div>

      <!-- STORY SUMMARY SUBVIEW -->
      <div id="kat-opt-summary" class="kat-opt-subview">
        <div class="kat-opt-summary">
          Levels Completed: ${savedSummary.levelsCleared ?? 0} / ${ALL_LEVELS.length}<br />
          Best Score: ${savedSummary.bestScore ?? 0}<br />
          Secrets Found: ${savedSummary.secretsFound ?? 0}<br />
          Player Name: ${localStorage.getItem('kat_player_name') || 'Subject'}
        </div>
      </div>

      <!-- DEV MODE SUBVIEW (PIN GATE + TOGGLES) -->
      <div id="kat-opt-dev" class="kat-opt-subview">
        <div id="kat-opt-dev-locked" class="kat-opt-dev-box">
          <div class="kat-opt-audio-label">Enter PIN to Unlock Dev Mode</div>
          <div class="kat-opt-pin-row">
            <input
              type="password"
              inputmode="numeric"
              maxlength="4"
              id="kat-opt-pin-input"
              class="kat-opt-pin-input"
              placeholder="••••"
              autocomplete="off"
            />
            <button type="button" class="kat-opt-back" id="kat-opt-pin-submit">Unlock</button>
          </div>
          <div class="kat-opt-dev-error" id="kat-opt-dev-error"></div>
        </div>

        <div id="kat-opt-dev-unlocked" class="kat-opt-dev-box" style="display: none;">
          <div class="kat-opt-audio-label">Developer Controls</div>
          <div class="kat-opt-dev-toggle">
            <span>Master Key</span>
            <button type="button" class="kat-opt-toggle-btn ${devSettings.masterKey ? 'on' : ''}" id="kat-opt-toggle-mk">
              ${devSettings.masterKey ? 'ON' : 'OFF'}
            </button>
          </div>
          <div class="kat-opt-dev-toggle">
            <span>Show Hitboxes</span>
            <button type="button" class="kat-opt-toggle-btn ${devSettings.showHitboxes ? 'on' : ''}" id="kat-opt-toggle-hb">
              ${devSettings.showHitboxes ? 'ON' : 'OFF'}
            </button>
          </div>
          <button type="button" class="kat-opt-back" id="kat-opt-dev-lock" style="align-self: flex-end;">
            Lock Dev Mode
          </button>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(backdrop);

  // --------------------------------------------------------------------------
  // ELEMENT REFS
  // --------------------------------------------------------------------------
  const heading = backdrop.querySelector('#kat-opt-heading') as HTMLDivElement;
  const mainView = backdrop.querySelector('#kat-opt-main') as HTMLDivElement;
  const levelsView = backdrop.querySelector('#kat-opt-levels') as HTMLDivElement;
  const summaryView = backdrop.querySelector('#kat-opt-summary') as HTMLDivElement;
  const devView = backdrop.querySelector('#kat-opt-dev') as HTMLDivElement;
  const backBtn = backdrop.querySelector('#kat-opt-back') as HTMLButtonElement;

  const muteInput = backdrop.querySelector('#kat-opt-mute') as HTMLInputElement;
  const volumeInput = backdrop.querySelector('#kat-opt-volume') as HTMLInputElement;
  const volumeLabel = backdrop.querySelector('#kat-opt-vol-label') as HTMLSpanElement;

  // Dev Mode refs
  const devLockedBox = backdrop.querySelector('#kat-opt-dev-locked') as HTMLDivElement;
  const devUnlockedBox = backdrop.querySelector('#kat-opt-dev-unlocked') as HTMLDivElement;
  const pinInput = backdrop.querySelector('#kat-opt-pin-input') as HTMLInputElement;
  const pinSubmit = backdrop.querySelector('#kat-opt-pin-submit') as HTMLButtonElement;
  const devError = backdrop.querySelector('#kat-opt-dev-error') as HTMLDivElement;
  const toggleMkBtn = backdrop.querySelector('#kat-opt-toggle-mk') as HTMLButtonElement;
  const toggleHbBtn = backdrop.querySelector('#kat-opt-toggle-hb') as HTMLButtonElement;
  const devLockBtn = backdrop.querySelector('#kat-opt-dev-lock') as HTMLButtonElement;

  // --------------------------------------------------------------------------
  // SUBVIEW NAVIGATION
  // --------------------------------------------------------------------------
  let subview: 'main' | 'levels' | 'summary' | 'dev' = 'main';

  const syncDevUI = () => {
    devLockedBox.style.display = devSettings.unlocked ? 'none' : 'flex';
    devUnlockedBox.style.display = devSettings.unlocked ? 'flex' : 'none';

    toggleMkBtn.textContent = devSettings.masterKey ? 'ON' : 'OFF';
    toggleMkBtn.classList.toggle('on', devSettings.masterKey);

    toggleHbBtn.textContent = devSettings.showHitboxes ? 'ON' : 'OFF';
    toggleHbBtn.classList.toggle('on', devSettings.showHitboxes);
  };

  const setSubview = (next: 'main' | 'levels' | 'summary' | 'dev') => {
    subview = next;
    mainView.style.display = next === 'main' ? '' : 'none';
    levelsView.classList.toggle('active', next === 'levels');
    summaryView.classList.toggle('active', next === 'summary');
    devView.classList.toggle('active', next === 'dev');
    heading.textContent =
      next === 'levels'
        ? 'Choose Level'
        : next === 'summary'
          ? 'Story Summary'
          : next === 'dev'
            ? 'Dev Mode'
            : 'Options';

    if (next === 'dev') {
      devError.textContent = '';
      pinInput.value = '';
      syncDevUI();
      if (!devSettings.unlocked) {
        setTimeout(() => pinInput.focus(), 0);
      }
    }
  };

  // --------------------------------------------------------------------------
  // AUDIO HANDLERS
  // --------------------------------------------------------------------------
  muteInput.addEventListener('change', () => {
    audioSettings.muted = muteInput.checked;
    callbacks.onClose();
  });

  volumeInput.addEventListener('input', () => {
    const val = Number(volumeInput.value);
    audioSettings.volume = val;
    volumeLabel.textContent = `${val}%`;
    callbacks.onClose();
  });

  // --------------------------------------------------------------------------
  // DEV MODE HANDLERS
  // --------------------------------------------------------------------------
  const tryUnlockDev = () => {
    if (pinInput.value.trim() === DEV_MODE_PIN) {
      devSettings.unlocked = true;
      devError.textContent = '';
      pinInput.value = '';
      syncDevUI();
      callbacks.onDevChange?.();
    } else {
      devError.textContent = 'Invalid PIN.';
      pinInput.value = '';
      pinInput.focus();
    }
  };

  pinSubmit.addEventListener('click', tryUnlockDev);
  pinInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') tryUnlockDev();
  });

  toggleMkBtn.addEventListener('click', () => {
    devSettings.masterKey = !devSettings.masterKey;
    syncDevUI();
    callbacks.onDevChange?.();
  });

  toggleHbBtn.addEventListener('click', () => {
    devSettings.showHitboxes = !devSettings.showHitboxes;
    syncDevUI();
    callbacks.onDevChange?.();
  });

  devLockBtn.addEventListener('click', () => {
    devSettings.unlocked = false;
    syncDevUI();
  });

  // --------------------------------------------------------------------------
  // BACK & CLICK DELEGATION
  // --------------------------------------------------------------------------
  backBtn.addEventListener('click', () => {
    if (subview !== 'main') {
      setSubview('main');
      return;
    }
    closeOptionsMenu();
    callbacks.onClose();
  });

  backdrop.addEventListener('click', (e) => {
    const target = e.target as HTMLElement | null;
    const navBtn = target?.closest('.kat-opt-btn') as HTMLButtonElement | null;
    if (navBtn) {
      const nav = navBtn.dataset.nav;
      if (nav === 'levels') setSubview('levels');
      else if (nav === 'summary') setSubview('summary');
      else if (nav === 'dev') setSubview('dev');
      else if (nav === 'exit') {
        closeOptionsMenu();
        callbacks.onExitToMenu();
      }
      return;
    }

    const levelBtn = target?.closest('.kat-opt-level-btn') as HTMLButtonElement | null;
    if (levelBtn) {
      const idx = Number(levelBtn.dataset.level);
      closeOptionsMenu();
      callbacks.onSelectLevel(idx);
    }
  });
}

// ============================================================================
// CLOSE / CLEANUP
// ============================================================================
export function closeOptionsMenu() {
  document.getElementById('kat-options-backdrop')?.remove();
  document.getElementById('kat-options-style')?.remove();
}