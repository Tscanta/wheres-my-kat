import { ALL_LEVELS } from './levels';

export interface GameCompleteOptions {
  playerName: string;
  score: number;
  timeText: string;
  secretsFound: number;
  endingLabel?: string;
  onReplay: () => void;
  onExitToMenu: () => void;
}

export function unmountGameCompleteModal() {
  const existing = document.getElementById('kat-complete-backdrop') as
    | (HTMLDivElement & { __cleanup?: () => void })
    | null;
  existing?.__cleanup?.();
  existing?.remove();
  document.getElementById('kat-complete-style')?.remove();
}

export function openGameCompleteModal(options: GameCompleteOptions) {
  unmountGameCompleteModal();

  // Persist stats for Options -> Story Summary
  try {
    const prev = JSON.parse(localStorage.getItem('kat_summary') || '{}');
    const nextSummary = {
      levelsCleared: Math.max(Number(prev.levelsCleared) || 0, ALL_LEVELS.length),
      bestScore: Math.max(Number(prev.bestScore) || 0, options.score),
      secretsFound: Math.max(Number(prev.secretsFound) || 0, options.secretsFound),
      lastTime: options.timeText,
    };
    localStorage.setItem('kat_summary', JSON.stringify(nextSummary));
  } catch {
    // Ignore storage quota / privacy mode errors
  }

  const style = document.createElement('style');
  style.id = 'kat-complete-style';
  style.textContent = `
    #kat-complete-backdrop {
      position: fixed;
      inset: 0;
      z-index: 9999;
      background: rgba(3, 6, 13, 0.84);
      backdrop-filter: blur(4px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
      font-family: Georgia, "Times New Roman", serif;
      color: #f5efe2;
      opacity: 0;
      transition: opacity 280ms ease;
    }

    #kat-complete-backdrop.is-open {
      opacity: 1;
    }

    .kat-cmp-panel {
      position: relative;
      width: min(92vw, 580px);
      background: rgba(6, 12, 24, 0.96);
      border-top: 2px solid rgba(226, 214, 190, 0.72);
      border-bottom: 2px solid rgba(226, 214, 190, 0.72);
      padding: 34px 34px 28px;
      text-align: center;
      box-shadow: 0 24px 68px rgba(0, 0, 0, 0.88);
      transform: translateY(12px) scale(0.98);
      transition: transform 320ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    #kat-complete-backdrop.is-open .kat-cmp-panel {
      transform: translateY(0) scale(1);
    }

    .kat-cmp-panel::before,
    .kat-cmp-panel::after {
      content: "◇";
      position: absolute;
      left: 50%;
      transform: translateX(-50%);
      color: #e6dcc8;
      font-size: 18px;
      line-height: 1;
      text-shadow: 0 0 12px #000;
    }
    .kat-cmp-panel::before { top: -10px; }
    .kat-cmp-panel::after { bottom: -10px; }

    .kat-cmp-eyebrow {
      font-size: 0.82rem;
      font-weight: 700;
      letter-spacing: 0.34em;
      text-transform: uppercase;
      color: #d8ccb4;
      margin-bottom: 10px;
    }

    .kat-cmp-title {
      font-size: clamp(1.8rem, 4.5vw, 2.8rem);
      font-weight: 700;
      letter-spacing: 0.18em;
      text-transform: uppercase;
      color: #f5efe2;
      padding-bottom: 16px;
      margin-bottom: 18px;
      border-bottom: 1px solid rgba(226, 214, 190, 0.3);
    }

    .kat-cmp-ending {
      font-family: "Palatino Linotype", "Book Antiqua", Palatino, Georgia, serif;
      font-style: italic;
      color: #fef08a;
      font-size: 1.05rem;
      letter-spacing: 0.06em;
      margin-bottom: 18px;
    }

    .kat-cmp-stats {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 10px;
      background: rgba(10, 18, 34, 0.78);
      border-top: 1px solid rgba(226, 214, 190, 0.35);
      border-bottom: 1px solid rgba(226, 214, 190, 0.35);
      padding: 16px 12px;
      margin-bottom: 24px;
    }

    .kat-cmp-stat-label {
      font-size: 0.72rem;
      letter-spacing: 0.22em;
      text-transform: uppercase;
      color: #d8ccb4;
      margin-bottom: 6px;
    }

    .kat-cmp-stat-val {
      font-size: 1.35rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      color: #f5efe2;
      font-variant-numeric: tabular-nums;
    }

    .kat-cmp-actions {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .kat-cmp-btn {
      position: relative;
      appearance: none;
      width: 100%;
      background: transparent;
      border: 2px solid transparent;
      color: #f5efe2;
      font-family: inherit;
      font-size: 1.02rem;
      font-weight: 700;
      letter-spacing: 0.22em;
      text-transform: uppercase;
      padding: 13px 40px;
      cursor: pointer;
      transition: background 120ms ease, color 120ms ease, border-color 120ms ease;
    }

    .kat-cmp-btn:hover,
    .kat-cmp-btn:focus-visible {
      outline: none;
      background: #f3ead8;
      color: #241c12;
      border-color: #9e8762;
      box-shadow: inset 0 0 0 1px #fffdf7, 0 4px 18px rgba(0, 0, 0, 0.5);
    }

    .kat-cmp-btn:hover::before,
    .kat-cmp-btn:focus-visible::before {
      content: "❖";
      position: absolute;
      left: 18px;
      top: 50%;
      transform: translateY(-50%);
      color: #5b4628;
      font-size: 1.05rem;
    }
  `;
  document.head.appendChild(style);

  const backdrop = document.createElement('div');
  backdrop.id = 'kat-complete-backdrop';
  backdrop.innerHTML = `
    <div class="kat-cmp-panel" role="dialog" aria-modal="true" aria-label="Game Complete">
      <div class="kat-cmp-eyebrow">Subject: ${options.playerName}</div>
      <div class="kat-cmp-title">Game Complete</div>
      ${options.endingLabel ? `<div class="kat-cmp-ending">${options.endingLabel}</div>` : ''}
      <div class="kat-cmp-stats">
        <div>
          <div class="kat-cmp-stat-label">Final Score</div>
          <div class="kat-cmp-stat-val">${options.score}</div>
        </div>
        <div>
          <div class="kat-cmp-stat-label">Total Time</div>
          <div class="kat-cmp-stat-val">${options.timeText}</div>
        </div>
        <div>
          <div class="kat-cmp-stat-label">Secrets</div>
          <div class="kat-cmp-stat-val">${options.secretsFound}</div>
        </div>
      </div>
      <div class="kat-cmp-actions">
        <button type="button" class="kat-cmp-btn" data-action="replay">Play Again</button>
        <button type="button" class="kat-cmp-btn" data-action="menu">Return to Menu</button>
      </div>
    </div>
  `;
  document.body.appendChild(backdrop);

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      backdrop.classList.add('is-open');
    });
  });

  const onClick = (e: MouseEvent) => {
    const btn = (e.target as HTMLElement | null)?.closest('.kat-cmp-btn') as HTMLButtonElement | null;
    if (!btn) return;
    const action = btn.dataset.action;
    unmountGameCompleteModal();
    if (action === 'replay') options.onReplay();
    else if (action === 'menu') options.onExitToMenu();
  };

  backdrop.addEventListener('click', onClick);
  (backdrop as unknown as { __cleanup?: () => void }).__cleanup = () => {
    backdrop.removeEventListener('click', onClick);
  };
}