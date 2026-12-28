export interface LevelTitleCardOptions {
  levelNumber: number;
  levelName: string;
  unlockDelayMs?: number; // default: 1500ms
  onDismiss?: () => void;
}

export function unmountLevelTitleCard() {
  const el = document.getElementById('kat-level-card-backdrop') as
    | (HTMLDivElement & { __cleanup?: () => void })
    | null;
  el?.__cleanup?.();
  el?.remove();
  document.getElementById('kat-level-card-style')?.remove();
}

export function mountLevelTitleCard(options: LevelTitleCardOptions) {
  unmountLevelTitleCard();

  const unlockDelayMs = options.unlockDelayMs ?? 1500;
  const mountedAt = performance.now();

  const style = document.createElement('style');
  style.id = 'kat-level-card-style';
  style.textContent = `
    #kat-level-card-backdrop {
      position: fixed;
      inset: 0;
      z-index: 9500;
      background: rgba(2, 4, 9, 0.92);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 28px;
      font-family: Georgia, "Times New Roman", serif;
      color: #f5efe2;
      user-select: none;
      cursor: default;
      opacity: 0;
      transition: opacity 900ms ease;
    }

    #kat-level-card-backdrop.is-open {
      opacity: 1;
    }

    #kat-level-card-backdrop.is-ready {
      cursor: pointer;
    }

    #kat-level-card-backdrop.is-closing {
      opacity: 0;
      pointer-events: none;
      transition: opacity 420ms ease;
    }

    .kat-lvl-card {
      position: relative;
      width: min(92vw, 820px);
      background: rgba(6, 12, 24, 0.96);
      border-top: 2px solid rgba(226, 214, 190, 0.72);
      border-bottom: 2px solid rgba(226, 214, 190, 0.72);
      padding: clamp(36px, 7vh, 72px) clamp(28px, 6vw, 64px);
      text-align: center;
      box-shadow: 0 24px 70px rgba(0, 0, 0, 0.88);
      opacity: 0;
      transform: scale(1.38);
      transition: opacity 1350ms cubic-bezier(0.16, 1, 0.3, 1),
                  transform 1350ms cubic-bezier(0.16, 1, 0.3, 1);
    }

    #kat-level-card-backdrop.is-open .kat-lvl-card {
      opacity: 1;
      transform: scale(1);
    }

    #kat-level-card-backdrop.is-closing .kat-lvl-card {
      opacity: 0;
      transform: scale(0.96);
      transition: opacity 380ms ease, transform 380ms ease;
    }

    .kat-lvl-card::before,
    .kat-lvl-card::after {
      content: "◇";
      position: absolute;
      left: 50%;
      transform: translateX(-50%);
      color: #e6dcc8;
      font-size: 20px;
      line-height: 1;
      text-shadow: 0 0 14px #000;
    }
    .kat-lvl-card::before { top: -11px; }
    .kat-lvl-card::after { bottom: -11px; }

    .kat-lvl-eyebrow {
      font-size: clamp(0.95rem, 1.8vw, 1.25rem);
      font-weight: 700;
      letter-spacing: 0.42em;
      text-transform: uppercase;
      color: #d8ccb4;
      margin-bottom: 14px;
    }

    .kat-lvl-title {
      font-size: clamp(2.2rem, 6.2vw, 4.4rem);
      font-weight: 700;
      letter-spacing: 0.14em;
      line-height: 1.12;
      color: #f5efe2;
      text-shadow: 0 6px 28px rgba(0, 0, 0, 0.95);
    }

    .kat-lvl-hint {
      margin-top: clamp(24px, 4vh, 42px);
      font-size: 0.85rem;
      letter-spacing: 0.24em;
      text-transform: uppercase;
      color: rgba(230, 220, 200, 0.35);
      transition: color 350ms ease;
    }

    #kat-level-card-backdrop.is-ready .kat-lvl-hint {
      color: rgba(243, 234, 216, 0.85);
    }
  `;
  document.head.appendChild(style);

  const backdrop = document.createElement('div');
  backdrop.id = 'kat-level-card-backdrop';
  backdrop.innerHTML = `
    <div class="kat-lvl-card">
      <div class="kat-lvl-eyebrow">Level ${options.levelNumber}</div>
      <div class="kat-lvl-title">${options.levelName}</div>
      <div class="kat-lvl-hint">Click anywhere to continue</div>
    </div>
  `;
  document.body.appendChild(backdrop);

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      backdrop.classList.add('is-open');
    });
  });

  let unlocked = false;
  let closing = false;
  let closeTimer: number | undefined;

  const unlockTimer = window.setTimeout(() => {
    unlocked = true;
    backdrop.classList.add('is-ready');
  }, unlockDelayMs);

  const dismiss = () => {
    if (!unlocked || closing) return;
    closing = true;
    backdrop.classList.remove('is-open', 'is-ready');
    backdrop.classList.add('is-closing');
    closeTimer = window.setTimeout(() => {
      unmountLevelTitleCard();
      options.onDismiss?.();
    }, 420);
  };

  const onClick = () => {
    if (performance.now() - mountedAt < unlockDelayMs) return;
    dismiss();
  };

  backdrop.addEventListener('click', onClick);

  (backdrop as unknown as { __cleanup?: () => void }).__cleanup = () => {
    window.clearTimeout(unlockTimer);
    window.clearTimeout(closeTimer);
    backdrop.removeEventListener('click', onClick);
  };
}