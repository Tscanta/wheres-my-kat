import { ALL_LEVELS } from './levels';

export interface AudioSettings {
  muted: boolean;
  volume: number; // 0 to 100
}

export const audioSettings: AudioSettings = {
  muted: false,
  volume: 80,
};

interface OptionsCallbacks {
  onClose: () => void;
  onSelectLevel: (levelIndex: number) => void;
  onExitToMenu: () => void;
}

const STORY_SUMMARY = `
  Your cat has gone missing. Following clues from its collar signal, you enter a mysterious laboratory owned by Dr. NULL—an elderly scientist grieving the loss of his own support cat.
  <br /><br />
  Trapped inside, you must explore 6 sectors, solve puzzles to earn keys (3 keys unlock each door), and uncover the truth behind <b>Project ECHO</b> and the unstable <b>ECHO Cat</b>.
`;

export function openOptionsMenu(callbacks: OptionsCallbacks): () => void {
  const overlay = document.createElement('div');
  overlay.style.cssText = `
    position: fixed; inset: 0; background: rgba(0, 0, 0, 0.78);
    display: flex; align-items: center; justify-content: center;
    z-index: 10000; font-family: monospace; color: #f8fafc;
  `;

  const levelButtons = ALL_LEVELS.map(
    (lvl, idx) =>
      `<button data-level="${idx}" style="text-align:left; padding:8px 10px; background:#1e293b; color:#e2e8f0; border:1px solid #334155; border-radius:4px; cursor:pointer;">${lvl.name}</button>`
  ).join('');

  overlay.innerHTML = `
    <div style="background:#0f172a; border:3px solid #38bdf8; border-radius:8px; padding:20px; width:420px; max-height:90vh; overflow-y:auto;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
        <div style="font-size:16px; font-weight:bold; color:#38bdf8;">OPTIONS</div>
        <button id="opt-back" style="padding:5px 10px; background:#334155; color:#fff; border:none; border-radius:4px; cursor:pointer;">← Go Back</button>
      </div>

      <!-- Main Tabs View -->
      <div id="view-main" style="display:flex; flex-direction:column; gap:10px;">
        <!-- Audio -->
        <div style="background:#1e293b; padding:12px; border-radius:6px;">
          <div style="font-weight:bold; margin-bottom:8px; color:#93c5fd;">Audio</div>
          <label style="display:flex; align-items:center; gap:8px; margin-bottom:8px; cursor:pointer;">
            <input id="opt-mute" type="checkbox" ${audioSettings.muted ? 'checked' : ''} />
            <span>Mute Audio</span>
          </label>
          <div style="display:flex; align-items:center; gap:10px;">
            <span style="font-size:12px;">Volume</span>
            <input id="opt-volume" type="range" min="0" max="100" value="${audioSettings.volume}" style="flex:1;" />
            <span id="opt-vol-label" style="width:34px; font-size:12px; text-align:right;">${audioSettings.volume}%</span>
          </div>
        </div>

        <button id="opt-open-levels" style="padding:10px; background:#2563eb; color:#fff; border:none; border-radius:4px; cursor:pointer; font-weight:bold;">Choose Level</button>
        <button id="opt-open-story" style="padding:10px; background:#7c3aed; color:#fff; border:none; border-radius:4px; cursor:pointer; font-weight:bold;">Story Summary</button>
        <button id="opt-exit" style="padding:10px; background:#dc2626; color:#fff; border:none; border-radius:4px; cursor:pointer; font-weight:bold;">Exit to Menu</button>
      </div>

      <!-- Level Select View -->
      <div id="view-levels" style="display:none; flex-direction:column; gap:8px;">
        <div style="font-weight:bold; color:#93c5fd; margin-bottom:4px;">Choose a Level</div>
        ${levelButtons}
        <button id="levels-back" style="margin-top:6px; padding:8px; background:#475569; color:#fff; border:none; border-radius:4px; cursor:pointer;">Back to Options</button>
      </div>

      <!-- Story Summary View -->
      <div id="view-story" style="display:none; flex-direction:column; gap:10px;">
        <div style="font-weight:bold; color:#c4b5fd;">Story Summary</div>
        <div style="background:#1e293b; padding:12px; border-radius:6px; line-height:1.5; font-size:13px;">${STORY_SUMMARY}</div>
        <button id="story-back" style="padding:8px; background:#475569; color:#fff; border:none; border-radius:4px; cursor:pointer;">Back to Options</button>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);

  const viewMain = overlay.querySelector('#view-main') as HTMLDivElement;
  const viewLevels = overlay.querySelector('#view-levels') as HTMLDivElement;
  const viewStory = overlay.querySelector('#view-story') as HTMLDivElement;

  const showView = (view: 'main' | 'levels' | 'story') => {
    viewMain.style.display = view === 'main' ? 'flex' : 'none';
    viewLevels.style.display = view === 'levels' ? 'flex' : 'none';
    viewStory.style.display = view === 'story' ? 'flex' : 'none';
  };

  const close = () => {
    overlay.remove();
    callbacks.onClose();
  };

  // Audio controls
  const muteInput = overlay.querySelector('#opt-mute') as HTMLInputElement;
  const volInput = overlay.querySelector('#opt-volume') as HTMLInputElement;
  const volLabel = overlay.querySelector('#opt-vol-label') as HTMLSpanElement;

  muteInput.addEventListener('change', () => {
    audioSettings.muted = muteInput.checked;
  });
  volInput.addEventListener('input', () => {
    audioSettings.volume = Number(volInput.value);
    volLabel.textContent = `${audioSettings.volume}%`;
  });

  // Navigation buttons
  overlay.querySelector('#opt-back')?.addEventListener('click', close);
  overlay.querySelector('#opt-open-levels')?.addEventListener('click', () => showView('levels'));
  overlay.querySelector('#opt-open-story')?.addEventListener('click', () => showView('story'));
  overlay.querySelector('#levels-back')?.addEventListener('click', () => showView('main'));
  overlay.querySelector('#story-back')?.addEventListener('click', () => showView('main'));

  overlay.querySelector('#opt-exit')?.addEventListener('click', () => {
    overlay.remove();
    callbacks.onExitToMenu();
  });

  // Level buttons
  overlay.querySelectorAll('button[data-level]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number((btn as HTMLButtonElement).dataset.level);
      overlay.remove();
      callbacks.onSelectLevel(idx);
    });
  });

  return close;
}