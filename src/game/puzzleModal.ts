import type { PuzzleData } from './types';

export interface PuzzleModalOptions {
  puzzle: PuzzleData;
  onSolved: (earnedPoints: number) => void;
  onClose: () => void;
}

export function unmountPuzzleModal() {
  const existing = document.getElementById('kat-puzzle-backdrop') as
    | (HTMLDivElement & { __cleanup?: () => void })
    | null;
  existing?.__cleanup?.();
  existing?.remove();
  document.getElementById('kat-puzzle-style')?.remove();
}

export function openPuzzleModalUI(options: PuzzleModalOptions) {
  unmountPuzzleModal();

  const { puzzle, onSolved, onClose } = options;
  let hintUsed = false;

  const style = document.createElement('style');
  style.id = 'kat-puzzle-style';
  style.textContent = `
    #kat-puzzle-backdrop {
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
      opacity: 0;
      transition: opacity 180ms ease;
    }

    #kat-puzzle-backdrop.is-open {
      opacity: 1;
    }

    .kat-puz-panel {
      position: relative;
      width: min(92vw, 540px);
      background: rgba(6, 12, 24, 0.95);
      border-top: 2px solid rgba(226, 214, 190, 0.65);
      border-bottom: 2px solid rgba(226, 214, 190, 0.65);
      padding: 28px 30px 24px;
      box-shadow: 0 20px 54px rgba(0, 0, 0, 0.82);
      transform: translateY(8px) scale(0.985);
      transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    #kat-puzzle-backdrop.is-open .kat-puz-panel {
      transform: translateY(0) scale(1);
    }

    .kat-puz-panel::before,
    .kat-puz-panel::after {
      content: "◇";
      position: absolute;
      left: 50%;
      transform: translateX(-50%);
      color: #e6dcc8;
      font-size: 16px;
      line-height: 1;
      text-shadow: 0 0 10px #000;
    }
    .kat-puz-panel::before { top: -9px; }
    .kat-puz-panel::after { bottom: -9px; }

    .kat-puz-title {
      font-size: 0.92rem;
      font-weight: 700;
      letter-spacing: 0.24em;
      text-transform: uppercase;
      color: #e6dcc8;
      padding-bottom: 10px;
      margin-bottom: 14px;
      border-bottom: 1px solid rgba(226, 214, 190, 0.28);
    }

    .kat-puz-prompt {
      font-size: clamp(1rem, 2vw, 1.18rem);
      line-height: 1.65;
      letter-spacing: 0.03em;
      color: #f5efe2;
      margin-bottom: 18px;
    }

    .kat-puz-input {
      width: 100%;
      box-sizing: border-box;
      background: rgba(10, 18, 34, 0.85);
      border: none;
      border-bottom: 2px solid rgba(226, 214, 190, 0.55);
      color: #fef08a;
      font-family: "Palatino Linotype", "Book Antiqua", Palatino, Georgia, serif;
      font-style: italic;
      font-size: 1.1rem;
      letter-spacing: 0.08em;
      padding: 10px 12px;
      outline: none;
      margin-bottom: 10px;
      transition: border-color 140ms ease;
    }

    .kat-puz-input:focus {
      border-bottom-color: #f3ead8;
    }

    .kat-puz-feedback {
      min-height: 22px;
      font-size: 0.88rem;
      letter-spacing: 0.05em;
      color: #e6dcc8;
      margin-bottom: 16px;
    }

    .kat-puz-feedback.is-error {
      color: #f3b5a8;
    }

    .kat-puz-actions {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
    }

    .kat-puz-right {
      display: flex;
      gap: 8px;
    }

    .kat-puz-btn {
      position: relative;
      appearance: none;
      background: transparent;
      border: 1px solid rgba(226, 214, 190, 0.4);
      color: #f5efe2;
      font-family: inherit;
      font-size: 0.88rem;
      font-weight: 700;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      padding: 9px 18px;
      cursor: pointer;
      transition: background 120ms ease, color 120ms ease, border-color 120ms ease;
    }

    .kat-puz-btn:hover,
    .kat-puz-btn:focus-visible {
      outline: none;
      background: #f3ead8;
      color: #241c12;
      border-color: #9e8762;
    }

    .kat-puz-btn.primary {
      border-color: rgba(243, 234, 216, 0.85);
      padding-left: 30px;
    }

    .kat-puz-btn.primary::before {
      content: "❖";
      position: absolute;
      left: 11px;
      top: 50%;
      transform: translateY(-50%);
      color: #e6dcc8;
      font-size: 0.85rem;
    }

    .kat-puz-btn.primary:hover::before,
    .kat-puz-btn.primary:focus-visible::before {
      color: #5b4628;
    }
  `;
  document.head.appendChild(style);

  const backdrop = document.createElement('div');
  backdrop.id = 'kat-puzzle-backdrop';
  backdrop.innerHTML = `
    <div class="kat-puz-panel" role="dialog" aria-modal="true" aria-label="${puzzle.title}">
      <div class="kat-puz-title">${puzzle.title}</div>
      <div class="kat-puz-prompt">${puzzle.prompt}</div>
      <input
        id="kat-puz-input"
        class="kat-puz-input"
        type="text"
        autocomplete="off"
      />
      <div id="kat-puz-feedback" class="kat-puz-feedback"></div>
      <div class="kat-puz-actions">
        <button type="button" class="kat-puz-btn" data-action="hint">Hint (-25)</button>
        <div class="kat-puz-right">
          <button type="button" class="kat-puz-btn" data-action="close">Close</button>
          <button type="button" class="kat-puz-btn primary" data-action="submit">Submit</button>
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

  const input = backdrop.querySelector('#kat-puz-input') as HTMLInputElement;
  const feedback = backdrop.querySelector('#kat-puz-feedback') as HTMLDivElement;
  input.focus();

  const close = () => {
    unmountPuzzleModal();
    onClose();
  };

  const submit = () => {
    if (input.value.trim().toLowerCase() === puzzle.answer.toLowerCase()) {
      const earned = Math.max(0, puzzle.points - (hintUsed ? 25 : 0));
      unmountPuzzleModal();
      onSolved(earned);
    } else {
      feedback.classList.add('is-error');
      feedback.textContent = 'Incorrect. Try again or request a hint.';
    }
  };

  const onClick = (e: MouseEvent) => {
    const btn = (e.target as HTMLElement | null)?.closest('.kat-puz-btn') as HTMLButtonElement | null;
    if (!btn) return;
    const action = btn.dataset.action;
    if (action === 'hint') {
      hintUsed = true;
      feedback.classList.remove('is-error');
      feedback.textContent = `Hint: ${puzzle.hint}`;
    } else if (action === 'close') {
      close();
    } else if (action === 'submit') {
      submit();
    }
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Enter') submit();
    if (e.key === 'Escape') close();
  };

  backdrop.addEventListener('click', onClick);
  input.addEventListener('keydown', onKeyDown);

  (backdrop as unknown as { __cleanup?: () => void }).__cleanup = () => {
    backdrop.removeEventListener('click', onClick);
    input.removeEventListener('keydown', onKeyDown);
  };
}