import { audioSettings, openOptionsMenu } from './optionsMenu';

export interface MenuOverlayCallbacks {
  onPlay: () => void;
  onSelectLevel: (idx: number) => void;
  onAudioSync: () => void;
}

export function mountMenuOverlay(callbacks: MenuOverlayCallbacks) {
  unmountMenuOverlay();

  const style = document.createElement('style');
  style.id = 'kat-menu-style';
  style.textContent = `
    #kat-menu-overlay {
      position: fixed;
      inset: 0;
      z-index: 20;
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      justify-content: flex-end;
      padding: 24px clamp(20px, 4vw, 68px) clamp(90px, 14vh, 170px) clamp(70px, 9vw, 150px);
      pointer-events: auto;
      font-family: Georgia, "Times New Roman", serif;
    }
    .kat-menu-stack {
      width: min(92vw, 520px);
      display: flex;
      flex-direction: column;
      border-top: 2px solid rgba(226, 214, 190, 0.65);
      border-bottom: 2px solid rgba(226, 214, 190, 0.65);
      padding: 18px 0;
      position: relative;
      background: transparent;
    }
    .kat-menu-stack::before,
    .kat-menu-stack::after {
      content: "◇";
      position: absolute;
      left: 50%;
      transform: translateX(-50%);
      color: #e6dcc8;
      font-size: 16px;
      line-height: 1;
      text-shadow: 0 0 10px #000;
    }
    .kat-menu-stack::before { top: -9px; }
    .kat-menu-stack::after { bottom: -9px; }

    .kat-menu-btn {
      position: relative;
      appearance: none;
      background: transparent;
      border: 2px solid transparent;
      color: #f5efe2;
      font-family: inherit;
      font-size: clamp(1.25rem, 1.8vw, 1.6rem);
      font-weight: 700;
      letter-spacing: 0.24em;
      text-transform: uppercase;
      text-align: center;
      padding: 18px 48px;
      cursor: pointer;
      text-shadow: 0 2px 8px rgba(0, 0, 0, 0.9);
      transition: background 120ms ease, color 120ms ease, border-color 120ms ease;
    }
    .kat-menu-btn:hover,
    .kat-menu-btn:focus-visible {
      outline: none;
      background: #f3ead8;
      color: #241c12;
      border-color: #9e8762;
      text-shadow: none;
      box-shadow: inset 0 0 0 1px #fffdf7, 0 4px 18px rgba(0, 0, 0, 0.5);
    }
    .kat-menu-btn:hover::before,
    .kat-menu-btn:focus-visible::before {
      content: "❖";
      position: absolute;
      left: 22px;
      top: 50%;
      transform: translateY(-50%);
      color: #5b4628;
      font-size: 1.25rem;
    }
    .kat-modal-backdrop {
      position: fixed;
      inset: 0;
      z-index: 40;
      background: rgba(0, 0, 0, 0.72);
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    }
    .kat-modal-card {
      width: min(90vw, 420px);
      background: #0f172a;
      border: 2px solid #d6cbb5;
      padding: 22px;
      color: #f8fafc;
    }
  `;
  document.head.appendChild(style);

  const root = document.createElement('div');
  root.id = 'kat-menu-overlay';
  root.innerHTML = `
    <nav class="kat-menu-stack" aria-label="Main Menu">
      <button class="kat-menu-btn" data-action="play">Play</button>
      <button class="kat-menu-btn" data-action="options">Options</button>
      <button class="kat-menu-btn" data-action="summary">Summary</button>
      <button class="kat-menu-btn" data-action="leaderboard">Leaderboard</button>
      <button class="kat-menu-btn" data-action="exit">Exit Game</button>
    </nav>
  `;
  document.body.appendChild(root);

  const openInfoModal = (title: string, bodyHtml: string) => {
    const backdrop = document.createElement('div');
    backdrop.className = 'kat-modal-backdrop';
    backdrop.innerHTML = `
      <div class="kat-modal-card">
        <div style="font-weight:700;letter-spacing:0.12em;margin-bottom:12px;color:#f3ead8;">${title}</div>
        <div style="font-size:13px;line-height:1.55;margin-bottom:16px;">${bodyHtml}</div>
        <button id="kat-modal-close" class="kat-menu-btn" style="width:100%;text-align:center;padding:10px;background:#f3ead8;color:#241c12;border-color:#9e8762;text-shadow:none;">Close</button>
      </div>
    `;
    document.body.appendChild(backdrop);
    backdrop.querySelector('#kat-modal-close')?.addEventListener('click', () => backdrop.remove());
  };

  root.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement | null)?.closest('.kat-menu-btn') as HTMLButtonElement | null;
    if (!btn) return;
    const action = btn.dataset.action;

    if (action === 'play') {
      unmountMenuOverlay();
      callbacks.onPlay();
    } else if (action === 'options') {
      openOptionsMenu({
        onClose: callbacks.onAudioSync,
        onSelectLevel: (idx) => {
          unmountMenuOverlay();
          callbacks.onSelectLevel(idx);
        },
        onExitToMenu: callbacks.onAudioSync,
      });
    } else if (action === 'summary') {
      const saved = JSON.parse(localStorage.getItem('kat_summary') || '{}');
      openInfoModal(
        'RUN SUMMARY',
        `Levels Completed: ${saved.levelsCleared ?? 0} / 6<br>Best Score: ${saved.bestScore ?? 0}<br>Secrets Found: ${saved.secretsFound ?? 0}<br>Audio: ${audioSettings.muted ? 'Muted' : `${audioSettings.volume}%`}`
      );
    } else if (action === 'leaderboard') {
      const rows: Array<{ name: string; score: number; time: string }> =
        JSON.parse(localStorage.getItem('kat_leaderboard') || '[]');
      const list = rows.length
        ? rows.slice(0, 5).map((r, i) => `${i + 1}. ${r.name} — ${r.score} pts (${r.time})`).join('<br>')
        : 'No runs recorded yet. Finish Level 6 to post a score.';
      openInfoModal('LEADERBOARD', list);
    } else if (action === 'exit') {
      window.close();
      openInfoModal('EXIT GAME', 'Browser tabs may block automatic closing. You can safely close this tab.');
    }
  });
}

export function unmountMenuOverlay() {
  document.getElementById('kat-menu-overlay')?.remove();
  document.getElementById('kat-menu-style')?.remove();
  document.querySelectorAll('.kat-modal-backdrop').forEach((el) => el.remove());
}