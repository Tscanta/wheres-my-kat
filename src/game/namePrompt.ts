export interface NamePromptCallbacks {
  onBack: () => void;
  onContinue: (playerName: string) => void;
}

export function mountNamePrompt(callbacks: NamePromptCallbacks) {
  unmountNamePrompt();

  const style = document.createElement('style');
  style.id = 'kat-name-style';
  style.textContent = `
    #kat-name-overlay {
      position: fixed;
      inset: 0;
      z-index: 30;
      background: #000000;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 20px;
      font-family: Georgia, "Times New Roman", serif;
      color: #f5efe2;
      overflow: hidden;
      user-select: none;
      opacity: 0;
      transition: opacity 240ms ease;
    }

    #kat-name-overlay.is-open {
      opacity: 1;
    }

    #kat-name-overlay.is-closing {
      opacity: 0;
      pointer-events: none;
    }

    #kat-eyes-layer {
      position: fixed;
      inset: 0;
      pointer-events: none;
      z-index: 0;
      overflow: hidden;
    }

    .kat-eye-pair {
      position: absolute;
      opacity: 0;
      transform: scale(0.92);
      transition: opacity 240ms ease, transform 240ms ease;
      filter: drop-shadow(0 0 10px rgba(250, 204, 21, 0.45));
    }

    .kat-eye-pair.visible {
      opacity: 0.9;
      transform: scale(1);
    }

    .kat-eye-svg {
      width: 68px;
      height: 28px;
      shape-rendering: crispEdges;
      image-rendering: pixelated;
    }

    .kat-eye-lid {
      transform-box: fill-box;
      transform-origin: center;
      animation: katPixelBlink 2.8s steps(2, end) infinite;
    }

    .kat-eye-pair:nth-child(2n) .kat-eye-lid {
      animation-delay: 0.7s;
      animation-duration: 2.2s;
    }

    .kat-eye-pair:nth-child(3n) .kat-eye-lid {
      animation-delay: 1.4s;
      animation-duration: 3.2s;
    }

    @keyframes katPixelBlink {
      0%, 72%, 100% { transform: scaleY(1); }
      77%, 82% { transform: scaleY(0.15); }
      87% { transform: scaleY(1); }
      92%, 96% { transform: scaleY(0.15); }
    }

    .kat-name-frame {
      position: relative;
      z-index: 2;
      width: min(92vw, 560px);
      min-height: 300px;
      border: none;
      box-shadow: none;
      background: #000000;
      padding: 28px 32px 24px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      transform: translateY(14px) scale(0.98);
      transition: transform 260ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    #kat-name-overlay.is-open .kat-name-frame {
      transform: translateY(0) scale(1);
    }

    #kat-name-overlay.is-closing .kat-name-frame {
      transform: translateY(-10px) scale(0.98);
    }

    .kat-name-center {
      margin: auto 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 14px;
    }

    .kat-hero-eyes {
      width: 124px;
      height: 44px;
      shape-rendering: crispEdges;
      image-rendering: pixelated;
      filter: drop-shadow(0 0 12px rgba(250, 204, 21, 0.55));
    }

    .kat-name-label {
      font-size: clamp(1.35rem, 2.6vw, 1.95rem);
      font-weight: 700;
      letter-spacing: 0.05em;
      color: #f8fafc;
      text-align: center;
    }

    .kat-name-input {
      width: min(86%, 320px);
      background: transparent;
      border: none;
      border-bottom: 2px solid #f5efe2;
      color: #fef08a;
      font-family: "Palatino Linotype", "Book Antiqua", Palatino, Georgia, serif;
      font-style: italic;
      font-size: clamp(1.1rem, 2vw, 1.45rem);
      letter-spacing: 0.08em;
      text-align: center;
      padding: 6px 10px;
      outline: none;
      transition: border-color 140ms ease;
    }

    .kat-name-input:focus {
      border-bottom-color: #facc15;
    }

    .kat-name-input.is-error {
      border-bottom-color: #f87171;
    }

    .kat-name-error {
      min-height: 18px;
      font-size: 0.85rem;
      letter-spacing: 0.04em;
      color: #fca5a5;
      text-align: center;
    }

    .kat-name-actions {
      display: flex;
      justify-content: flex-end;
      gap: 18px;
      margin-top: 18px;
    }

    .kat-name-btn {
      appearance: none;
      background: transparent;
      border: 2px solid transparent;
      color: #f5efe2;
      font-family: inherit;
      font-size: clamp(1rem, 1.7vw, 1.25rem);
      font-weight: 700;
      letter-spacing: 0.12em;
      padding: 6px 14px;
      cursor: pointer;
      transition: background 120ms ease, color 120ms ease, border-color 120ms ease, opacity 120ms ease;
    }

    .kat-name-btn:disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }

    .kat-name-btn:not(:disabled):hover,
    .kat-name-btn:not(:disabled):focus-visible {
      outline: none;
      background: #f3ead8;
      color: #241c12;
      border-color: #9e8762;
    }
  `;
  document.head.appendChild(style);

  const eyeSvgMarkup = (cls: string) => `
    <svg class="${cls}" viewBox="0 0 28 10" aria-hidden="true">
      <g class="kat-eye-lid">
        <rect x="2" y="4" width="10" height="2" fill="#facc15" />
        <rect x="4" y="2" width="6" height="6" fill="#facc15" />
        <rect x="6" y="1" width="2" height="8" fill="#facc15" />
        <rect x="6" y="3" width="2" height="4" fill="#090d16" />

        <rect x="16" y="4" width="10" height="2" fill="#facc15" />
        <rect x="18" y="2" width="6" height="6" fill="#facc15" />
        <rect x="20" y="1" width="2" height="8" fill="#facc15" />
        <rect x="20" y="3" width="2" height="4" fill="#090d16" />
      </g>
    </svg>
  `;

  const root = document.createElement('div');
  root.id = 'kat-name-overlay';
  root.innerHTML = `
    <div id="kat-eyes-layer"></div>
    <div class="kat-name-frame">
      <div class="kat-name-center">
        ${eyeSvgMarkup('kat-hero-eyes')}
        <label class="kat-name-label" for="kat-name-input">What's your name?</label>
        <input
          id="kat-name-input"
          class="kat-name-input"
          type="text"
          maxlength="20"
          autocomplete="off"
          required
          value=""
        />
        <div id="kat-name-error" class="kat-name-error" role="alert"></div>
      </div>
      <div class="kat-name-actions">
        <button type="button" class="kat-name-btn" data-action="back">Back</button>
        <button type="button" class="kat-name-btn" data-action="continue" disabled>Continue</button>
      </div>
    </div>
  `;
  document.body.appendChild(root);

  requestAnimationFrame(() => {
    root.classList.add('is-open');
  });

  const eyesLayer = root.querySelector('#kat-eyes-layer') as HTMLDivElement;
  const eyePairs: HTMLDivElement[] = [];

  for (let i = 0; i < 6; i++) {
    const pair = document.createElement('div');
    pair.className = 'kat-eye-pair';
    pair.innerHTML = eyeSvgMarkup('kat-eye-svg');
    eyesLayer.appendChild(pair);
    eyePairs.push(pair);
  }

  const spawnRandomEye = (pair: HTMLDivElement) => {
    const x = 4 + Math.random() * 82;
    const y = 6 + Math.random() * 78;
    const scale = 0.7 + Math.random() * 0.7;
    pair.style.left = `${x}%`;
    pair.style.top = `${y}%`;
    pair.style.transform = `scale(${scale})`;
    pair.classList.add('visible');

    const stayMs = 1100 + Math.random() * 2400;
    window.setTimeout(() => {
      pair.classList.remove('visible');
    }, stayMs);
  };

  const intervals = eyePairs.map((pair, idx) => {
    window.setTimeout(() => spawnRandomEye(pair), idx * 450);
    return window.setInterval(() => {
      if (Math.random() < 0.72) spawnRandomEye(pair);
    }, 2400 + idx * 550);
  });

  const cleanupTimers = () => {
    intervals.forEach((id) => window.clearInterval(id));
  };
  (root as unknown as { __cleanupTimers?: () => void }).__cleanupTimers = cleanupTimers;

  const input = root.querySelector('#kat-name-input') as HTMLInputElement;
  const errorEl = root.querySelector('#kat-name-error') as HTMLDivElement;
  const continueBtn = root.querySelector('[data-action="continue"]') as HTMLButtonElement;

  const syncValidation = (showMessage = false) => {
    const cleanName = input.value.trim();
    const isValid = cleanName.length > 0;
    continueBtn.disabled = !isValid;

    if (isValid) {
      input.classList.remove('is-error');
      errorEl.textContent = '';
    } else if (showMessage) {
      input.classList.add('is-error');
      errorEl.textContent = 'Enter a name to continue.';
    }
    return cleanName;
  };

  input.focus();

  let closing = false;
  const transitionOut = (afterClose: () => void) => {
    if (closing) return;
    closing = true;
    cleanupTimers();
    root.classList.remove('is-open');
    root.classList.add('is-closing');
    window.setTimeout(() => {
      unmountNamePrompt();
      afterClose();
    }, 220);
  };

  const submit = () => {
    const cleanName = syncValidation(true);
    if (!cleanName) {
      input.focus();
      return;
    }
    localStorage.setItem('kat_player_name', cleanName);
    transitionOut(() => callbacks.onContinue(cleanName));
  };

  input.addEventListener('input', () => syncValidation(false));

  root.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement | null)?.closest('.kat-name-btn') as HTMLButtonElement | null;
    if (!btn) return;
    if (btn.dataset.action === 'back') {
      transitionOut(callbacks.onBack);
    } else if (btn.dataset.action === 'continue') {
      submit();
    }
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      submit();
    }
    if (e.key === 'Escape') {
      transitionOut(callbacks.onBack);
    }
  });
}

export function unmountNamePrompt() {
  const root = document.getElementById('kat-name-overlay') as
    | (HTMLDivElement & { __cleanupTimers?: () => void })
    | null;
  root?.__cleanupTimers?.();
  root?.remove();
  document.getElementById('kat-name-style')?.remove();
}