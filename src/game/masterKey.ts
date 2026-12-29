import type { PuzzleData } from './types';

export interface MasterKeyController {
  isEnabled: () => boolean;
  setEnabled: (enabled: boolean) => void;
  toggle: () => boolean;
  formatAnswer: (puzzle?: PuzzleData) => string | null;
  onJumpNextRoom?: () => void;
  destroy: () => void;
}

const STORAGE_KEY = 'kat_master_key_enabled';

export function getPuzzleAnswer(puzzle?: PuzzleData): string | null {
  if (!puzzle) return null;
  const record = puzzle as unknown as Record<string, unknown>;
  for (const key of ['answer', 'solution', 'code', 'expectedAnswer', 'correctAnswer']) {
    const val = record[key];
    if (typeof val === 'string' && val.trim()) return val.trim();
    if (typeof val === 'number') return String(val);
  }
  if (Array.isArray(record.options) && typeof record.correctIndex === 'number') {
    const chosen = record.options[record.correctIndex];
    if (chosen !== undefined) return String(chosen);
  }
  return null;
}

export function mountMasterKey(opts?: {
  initialEnabled?: boolean;
  onToggle?: (enabled: boolean) => void;
  onJumpNextRoom?: () => void;
}): MasterKeyController {
  unmountMasterKey();

  const saved = localStorage.getItem(STORAGE_KEY) === 'true';
  let enabled = opts?.initialEnabled ?? saved;

  const style = document.createElement('style');
  style.id = 'kat-master-key-style';
  style.textContent = `
    #kat-master-key-hud {
      position: fixed;
      top: 12px;
      left: 12px;
      z-index: 9500;
      display: flex;
      flex-direction: column;
      gap: 6px;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      pointer-events: auto;
    }
    .kat-mk-row {
      display: flex;
      gap: 6px;
      align-items: center;
    }
    .kat-mk-btn {
      appearance: none;
      background: rgba(15, 23, 42, 0.92);
      color: #e2e8f0;
      border: 1px solid #475569;
      padding: 5px 10px;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      cursor: pointer;
    }
    .kat-mk-btn.is-on {
      background: #f59e0b;
      color: #0f172a;
      border-color: #fde68a;
    }
    .kat-mk-answer {
      max-width: 340px;
      background: rgba(2, 6, 23, 0.95);
      border: 1px solid #f59e0b;
      color: #fde68a;
      padding: 6px 10px;
      font-size: 11px;
      line-height: 1.4;
      display: none;
    }
    .kat-mk-answer.is-visible {
      display: block;
    }
  `;
  document.head.appendChild(style);

  const hud = document.createElement('div');
  hud.id = 'kat-master-key-hud';
  hud.innerHTML = `
    <div class="kat-mk-row">
      <button id="kat-mk-toggle" type="button" class="kat-mk-btn">Master Key: OFF</button>
      <button id="kat-mk-next" type="button" class="kat-mk-btn">Next Room ▸</button>
    </div>
    <div id="kat-mk-answer" class="kat-mk-answer"></div>
  `;
  document.body.appendChild(hud);

  const toggleBtn = hud.querySelector('#kat-mk-toggle') as HTMLButtonElement;
  const nextBtn = hud.querySelector('#kat-mk-next') as HTMLButtonElement;
  const answerBox = hud.querySelector('#kat-mk-answer') as HTMLDivElement;

  const render = () => {
    toggleBtn.textContent = enabled ? 'Master Key: ON' : 'Master Key: OFF';
    toggleBtn.classList.toggle('is-on', enabled);
    if (!enabled) {
      answerBox.textContent = '';
      answerBox.classList.remove('is-visible');
    }
  };

  const setEnabled = (next: boolean) => {
    enabled = next;
    localStorage.setItem(STORAGE_KEY, String(enabled));
    render();
    opts?.onToggle?.(enabled);
  };

  const onToggleClick = (e: MouseEvent) => {
    e.stopPropagation();
    setEnabled(!enabled);
  };

  const onNextClick = (e: MouseEvent) => {
    e.stopPropagation();
    opts?.onJumpNextRoom?.();
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.altKey && e.key.toLowerCase() === 'm') {
      setEnabled(!enabled);
    }
  };

  toggleBtn.addEventListener('click', onToggleClick);
  nextBtn.addEventListener('click', onNextClick);
  window.addEventListener('keydown', onKeyDown);
  render();

  const destroy = () => {
    toggleBtn.removeEventListener('click', onToggleClick);
    nextBtn.removeEventListener('click', onNextClick);
    window.removeEventListener('keydown', onKeyDown);
    unmountMasterKey();
  };

  return {
    isEnabled: () => enabled,
    setEnabled,
    toggle: () => {
      setEnabled(!enabled);
      return enabled;
    },
    formatAnswer: (puzzle?: PuzzleData) => {
      const ans = getPuzzleAnswer(puzzle);
      if (!enabled) return ans;
      answerBox.textContent = ans ? `ANSWER: ${ans}` : 'ANSWER: (check puzzle data field)';
      answerBox.classList.add('is-visible');
      return ans;
    },
    onJumpNextRoom: opts?.onJumpNextRoom,
    destroy,
  };
}

export function unmountMasterKey() {
  document.getElementById('kat-master-key-hud')?.remove();
  document.getElementById('kat-master-key-style')?.remove();
}