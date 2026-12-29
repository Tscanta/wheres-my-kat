import { audioSettings, openOptionsMenu } from './optionsMenu';

export interface MenuOverlayCallbacks {
  onPlay: () => void;
  onSelectLevel: (idx: number) => void;
  onAudioSync: () => void;
}

const GITHUB_REPO_URL = 'https://github.com/Tscanta/wheres-my-kat';
const COGAAN_LOGO_URL = `${import.meta.env.BASE_URL}assets/backgrounds/cogaan-logo.png`;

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
    .kat-credits-backdrop {
      position: fixed;
      inset: 0;
      z-index: 60;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
      background: rgba(0, 0, 0, 0.28);
      backdrop-filter: blur(2px);
      opacity: 0;
      transition: opacity 260ms cubic-bezier(0.22, 1, 0.36, 1), backdrop-filter 260ms cubic-bezier(0.22, 1, 0.36, 1);
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    }
    .kat-credits-backdrop.is-open {
      opacity: 1;
    }
    .kat-credits-backdrop.is-closing {
      opacity: 0;
      backdrop-filter: blur(0px);
      pointer-events: none;
    }
    .kat-credits-window {
      position: relative;
      width: min(500px, 92vw);
      padding: 28px 26px 26px;
      background: #070b14;
      border: 2px solid rgba(226, 214, 190, 0.85);
      box-shadow: 0 24px 64px rgba(0, 0, 0, 0.78), inset 0 0 0 1px rgba(255, 253, 247, 0.14);
      color: #f8fafc;
      overflow: hidden;
      opacity: 0;
      transform: translateY(18px) scale(0.94);
      transition: opacity 300ms cubic-bezier(0.16, 1, 0.3, 1), transform 340ms cubic-bezier(0.16, 1, 0.3, 1);
    }
    .kat-credits-backdrop.is-open .kat-credits-window {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
    .kat-credits-backdrop.is-closing .kat-credits-window {
      opacity: 0;
      transform: translateY(12px) scale(0.95);
      transition: opacity 210ms cubic-bezier(0.4, 0, 1, 1), transform 230ms cubic-bezier(0.4, 0, 1, 1);
    }
    .kat-credits-bg-logo {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: contain;
      opacity: 0.14;
      pointer-events: none;
      user-select: none;
      transform: scale(1.06);
    }
    .kat-credits-body {
      position: relative;
      z-index: 1;
      text-align: center;
    }
    .kat-credits-close-x {
      position: absolute;
      top: 10px;
      right: 10px;
      z-index: 2;
      width: 28px;
      height: 28px;
      appearance: none;
      background: rgba(15, 23, 42, 0.9);
      border: 1px solid rgba(226, 214, 190, 0.55);
      color: #f3ead8;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 15px;
      line-height: 1;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: background 140ms ease, color 140ms ease, border-color 140ms ease, transform 140ms ease;
    }
    .kat-credits-close-x:hover,
    .kat-credits-close-x:focus-visible {
      outline: none;
      background: #f3ead8;
      color: #18120b;
      border-color: #f3ead8;
      transform: scale(1.06);
    }
    .kat-credits-link {
      color: #38bdf8;
      text-decoration: underline;
      word-break: break-all;
    }
  `;
  document.head.appendChild(style);

  const root = document.createElement('div');
  root.id = 'kat-menu-overlay';
  root.innerHTML = `
    <nav class="kat-menu-stack" aria-label="Main Menu">
      <button class="kat-menu-btn" data-action="play">Play</button>
      <button class="kat-menu-btn" data-action="options">Options</button>
      <button class="kat-menu-btn" data-action="credits">Credits</button>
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

  const openCreditsModal = () => {
    document.querySelectorAll('.kat-credits-backdrop').forEach((el) => el.remove());

    const backdrop = document.createElement('div');
    backdrop.className = 'kat-credits-backdrop';
    backdrop.innerHTML = `
      <div class="kat-credits-window" role="dialog" aria-modal="true" aria-label="Credits">
        <button
          id="kat-credits-close"
          type="button"
          class="kat-credits-close-x"
          aria-label="Close Credits"
          title="Close"
        >
          ×
        </button>
        <img
          src="${COGAAN_LOGO_URL}"
          alt=""
          aria-hidden="true"
          class="kat-credits-bg-logo"
        />
        <div class="kat-credits-body">
          <div style="font-size:11px;letter-spacing:0.25em;color:#f59e0b;margin-bottom:8px;">CREDITS</div>
          <h2 style="margin:0 0 12px;font-size:clamp(1.35rem,2.4vw,1.8rem);letter-spacing:0.1em;color:#f3ead8;">
            WHERE'S MY KAT?
          </h2>
          <p style="margin:0 0 16px;font-size:14px;line-height:1.65;color:#e2e8f0;">
            @cogaan team — GITAM University, Hyderabad
          </p>
          <div style="font-size:13px;">
            <a
              href="${GITHUB_REPO_URL}"
              target="_blank"
              rel="noopener noreferrer"
              class="kat-credits-link"
            >
              ${GITHUB_REPO_URL}
            </a>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(backdrop);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        backdrop.classList.add('is-open');
      });
    });

    let closing = false;
    const cleanup = () => {
      if (closing) return;
      closing = true;
      window.removeEventListener('keydown', onKeyDown);
      backdrop.classList.remove('is-open');
      backdrop.classList.add('is-closing');

      const finishRemove = () => backdrop.remove();
      backdrop.addEventListener('transitionend', finishRemove, { once: true });
      window.setTimeout(finishRemove, 280);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') cleanup();
    };

    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) cleanup();
    });
    backdrop.querySelector('#kat-credits-close')?.addEventListener('click', cleanup);
    window.addEventListener('keydown', onKeyDown);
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
    } else if (action === 'credits') {
      openCreditsModal();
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
  document.querySelectorAll('.kat-credits-backdrop').forEach((el) => el.remove());
}
 