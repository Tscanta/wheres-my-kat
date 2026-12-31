import type { DialogueLine } from './types';

export interface KatinatorRiddle {
  id: string;
  question: string;
  hint: string;
  answers: string[];
  rewardPoints: number;
}

export const KATINATOR_RIDDLES: KatinatorRiddle[] = [
  {
    id: 'kat-riddle-1',
    question:
      'I travel across the world, yet I have no feet.\nI carry messages, yet I have no mouth.\nI connect strangers, yet I have no hands.\nWhat am I?',
    hint: 'Think about what connects computers and people across different countries.',
    answers: ['the internet', 'internet'],
    rewardPoints: 150,
  },
  {
    id: 'kat-riddle-2',
    question:
      'I remember everything you give me,\nbut forget it all when my power disappears.\nWhat am I?',
    hint: 'Your computer uses me to temporarily store information while programs are running.',
    answers: ['ram', 'random access memory'],
    rewardPoints: 150,
  },
  {
    id: 'kat-riddle-3',
    question:
      "I hide between the lines,\nI can ruin a thousand instructions,\nyet sometimes I'm caused by just one missing symbol.\nWhat am I?",
    hint: 'Programmers spend hours searching for me when their code refuses to work.',
    answers: ['bug', 'error', 'a bug', 'an error', 'bug / error', 'bug or error'],
    rewardPoints: 150,
  },
  {
    id: 'kat-riddle-4',
    question:
      'I have a name, but no identity.\nI can hold a number, a word, or even nothing.\nMy contents can change, but my name remains.\nWhat am I?',
    hint: 'In programming, you might write score = 100 to create me.',
    answers: ['variable'],
    rewardPoints: 150,
  },
  {
    id: 'kat-riddle-5',
    question:
      'I am unique, yet I leave no mark.\nI identify a device without knowing its name.\nEvery device connected to a network may have me.\nWhat am I?',
    hint: 'Think about the numerical address used to identify devices on a network.',
    answers: ['ip address', 'ip'],
    rewardPoints: 150,
  },
  {
    id: 'kat-riddle-6',
    question:
      'I connect two programs that speak different languages.\nNeither needs to know how the other works.\nThey communicate because I exist.\nWhat am I?',
    hint: 'Web developers use me to let applications communicate.',
    answers: ['api', 'application programming interface'],
    rewardPoints: 150,
  },
];

export interface KatinatorSolveResult {
  pointsEarned: number;
  wrongAttempts: number;
  defeatDialogue: DialogueLine[];
}

const STORAGE_KEY = 'kat_riddle_deck_v1';

function normalizeAnswer(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/\([^)]*\)/g, ' ')
    .replace(/^(a|an|the)\s+/i, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function isKatinatorAnswerCorrect(input: string, riddle: KatinatorRiddle): boolean {
  const guess = normalizeAnswer(input);
  if (!guess) return false;

  return riddle.answers.some((candidate) => {
    const parts = candidate.split('/').map((p) => normalizeAnswer(p));
    return parts.includes(guess);
  });
}

/**
 * Picks a new riddle each play, cycling through all 6 before repeating.
 */
export function pickNextKatinatorRiddle(): KatinatorRiddle {
  let remainingIds: string[] = [];
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) remainingIds = parsed.filter((x) => typeof x === 'string');
    }
  } catch {
    remainingIds = [];
  }

  if (remainingIds.length === 0) {
    remainingIds = KATINATOR_RIDDLES.map((r) => r.id);
    for (let i = remainingIds.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [remainingIds[i], remainingIds[j]] = [remainingIds[j], remainingIds[i]];
    }
  }

  const nextId = remainingIds.shift()!;
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(remainingIds));
  } catch {
    // ignore storage errors
  }

  return KATINATOR_RIDDLES.find((r) => r.id === nextId) ?? KATINATOR_RIDDLES[0];
}

function getWrongAttemptTaunt(wrongAttempts: number): string {
  if (wrongAttempts === 2) return 'Hahaha, seriously? It’s so easy.';
  if (wrongAttempts === 3) return 'Damn, go back to school bro, hahahaha!';
  if (wrongAttempts >= 4) return 'Loserrrr.';
  return 'Wrong answer. try again.';
}

export function getKatinatorDefeatDialogue(wrongAttempts: number): DialogueLine[] {
  if (wrongAttempts >= 4) {
    return [
      {
        speaker: 'Katinator',
        text: 'Oh, NOW you get it?! Okay, nerd. Took you long enough.',
        portraitColor: 0xf43f5e,
      },
      {
        speaker: 'Katinator',
        text: 'Fine, take your +150 pts and go, I’m dissolving back into the static!',
        portraitColor: 0xf43f5e,
      },
    ];
  }

  return [
    {
      speaker: 'Katinator',
      text: 'Tch... you actually solved it. Fine, the core seal is yours.',
      portraitColor: 0xf43f5e,
    },
    {
      speaker: 'Katinator',
      text: 'Don’t celebrate yet, I’m dissolving back into the static!',
      portraitColor: 0xf43f5e,
    },
  ];
}

export const KATINATOR_DEFEAT_DIALOGUE: DialogueLine[] = getKatinatorDefeatDialogue(0);

let activeModalEl: HTMLDivElement | null = null;
let activeStyleEl: HTMLStyleElement | null = null;

export function unmountKatinatorRiddleModal(): void {
  activeModalEl?.remove();
  activeModalEl = null;
  activeStyleEl?.remove();
  activeStyleEl = null;
}

export function openKatinatorRiddleModal(params: {
  riddle: KatinatorRiddle;
  onSolved: (result: KatinatorSolveResult) => void;
  onClose?: () => void;
}): void {
  unmountKatinatorRiddleModal();

  const { riddle, onSolved, onClose } = params;
  let wrongAttempts = 0;

  const style = document.createElement('style');
  style.id = 'kat-riddle-style';
  style.textContent = `
    #kat-riddle-backdrop {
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

    .kat-riddle-panel {
      width: min(92vw, 540px);
      background: rgba(6, 12, 24, 0.94);
      border-top: 2px solid rgba(226, 214, 190, 0.65);
      border-bottom: 2px solid rgba(226, 214, 190, 0.65);
      padding: 26px 28px 24px;
      position: relative;
      box-shadow: 0 18px 48px rgba(0, 0, 0, 0.75);
      box-sizing: border-box;
    }

    .kat-riddle-panel::before,
    .kat-riddle-panel::after {
      content: "◇";
      position: absolute;
      left: 50%;
      transform: translateX(-50%);
      color: #e6dcc8;
      font-size: 16px;
      line-height: 1;
      text-shadow: 0 0 10px #000;
    }
    .kat-riddle-panel::before { top: -9px; }
    .kat-riddle-panel::after { bottom: -9px; }

    .kat-riddle-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 16px;
      padding-bottom: 12px;
      border-bottom: 1px solid rgba(226, 214, 190, 0.25);
    }

    .kat-riddle-title {
      font-size: 1.2rem;
      font-weight: 700;
      letter-spacing: 0.22em;
      text-transform: uppercase;
      color: #f5efe2;
      text-shadow: 0 2px 8px rgba(0, 0, 0, 0.9);
    }

    .kat-riddle-pts {
      font-size: 0.8rem;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      color: #e6dcc8;
      border: 1px solid rgba(226, 214, 190, 0.35);
      padding: 4px 10px;
      background: rgba(10, 18, 34, 0.72);
    }

    .kat-riddle-question {
      background: rgba(10, 18, 34, 0.72);
      border-top: 1px solid rgba(226, 214, 190, 0.35);
      border-bottom: 1px solid rgba(226, 214, 190, 0.35);
      padding: 16px 18px;
      margin-bottom: 14px;
      white-space: pre-line;
      line-height: 1.65;
      font-size: 1rem;
      color: #f5efe2;
      text-shadow: 0 1px 4px rgba(0, 0, 0, 0.8);
    }

    .kat-riddle-hint {
      display: none;
      margin-bottom: 14px;
      padding: 10px 14px;
      background: rgba(10, 18, 34, 0.72);
      border-left: 2px solid #e6dcc8;
      color: #e6dcc8;
      font-size: 0.92rem;
      letter-spacing: 0.04em;
    }

    .kat-riddle-input {
      width: 100%;
      box-sizing: border-box;
      appearance: none;
      background: rgba(4, 8, 16, 0.9);
      border: 1px solid rgba(226, 214, 190, 0.45);
      color: #f5efe2;
      font-family: inherit;
      font-size: 1rem;
      letter-spacing: 0.08em;
      padding: 11px 14px;
      outline: none;
      transition: border-color 120ms ease;
    }

    .kat-riddle-input:focus {
      border-color: #f3ead8;
    }

    .kat-riddle-feedback {
      min-height: 1.3em;
      margin: 8px 0 14px;
      font-size: 0.88rem;
      letter-spacing: 0.08em;
      color: #f3b5a8;
    }

    .kat-riddle-actions {
      display: flex;
      gap: 10px;
      justify-content: flex-end;
    }

    .kat-riddle-btn {
      position: relative;
      appearance: none;
      background: transparent;
      border: 1px solid rgba(226, 214, 190, 0.45);
      color: #e6dcc8;
      font-family: inherit;
      font-size: 0.85rem;
      font-weight: 700;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      padding: 9px 16px;
      cursor: pointer;
      transition: background 120ms ease, color 120ms ease, border-color 120ms ease;
    }

    .kat-riddle-btn:hover,
    .kat-riddle-btn:focus-visible {
      outline: none;
      background: #f3ead8;
      color: #241c12;
      border-color: #9e8762;
      box-shadow: inset 0 0 0 1px #fffdf7, 0 4px 18px rgba(0, 0, 0, 0.5);
    }

    .kat-riddle-btn.primary {
      background: rgba(10, 18, 34, 0.85);
      border-color: rgba(226, 214, 190, 0.7);
      color: #f5efe2;
    }

    .kat-riddle-btn.primary:hover,
    .kat-riddle-btn.primary:focus-visible {
      background: #f3ead8;
      color: #241c12;
      border-color: #9e8762;
    }
  `;
  document.head.appendChild(style);
  activeStyleEl = style;

  const overlay = document.createElement('div');
  overlay.id = 'kat-riddle-backdrop';
  overlay.innerHTML = `
    <div class="kat-riddle-panel" role="dialog" aria-modal="true" aria-label="Katinator Riddle">
      <div class="kat-riddle-header">
        <div class="kat-riddle-title">Katinator's Riddle</div>
        <div class="kat-riddle-pts">+${riddle.rewardPoints} pts</div>
      </div>
      <div class="kat-riddle-question">${riddle.question}</div>
      <div id="kat-hint" class="kat-riddle-hint">Hint: ${riddle.hint}</div>
      <input id="kat-answer-input" class="kat-riddle-input" type="text" autocomplete="off" placeholder="Enter your answer..." />
      <div id="kat-feedback" class="kat-riddle-feedback"></div>
      <div class="kat-riddle-actions">
        <button id="kat-hint-btn" class="kat-riddle-btn" type="button">Hint</button>
        <button id="kat-close-btn" class="kat-riddle-btn" type="button">Go Back</button>
        <button id="kat-submit-btn" class="kat-riddle-btn primary" type="button">Submit</button>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);
  activeModalEl = overlay;

  const input = overlay.querySelector('#kat-answer-input') as HTMLInputElement;
  const feedback = overlay.querySelector('#kat-feedback') as HTMLDivElement;
  const hintEl = overlay.querySelector('#kat-hint') as HTMLDivElement;

  const finishClose = () => {
    unmountKatinatorRiddleModal();
    onClose?.();
  };

  const submit = () => {
    if (isKatinatorAnswerCorrect(input.value, riddle)) {
      const defeatDialogue = getKatinatorDefeatDialogue(wrongAttempts);
      unmountKatinatorRiddleModal();
      onSolved({
        pointsEarned: riddle.rewardPoints,
        wrongAttempts,
        defeatDialogue,
      });
    } else {
      wrongAttempts += 1;
      feedback.textContent = getWrongAttemptTaunt(wrongAttempts);
      input.focus();
      input.select();
    }
  };

  overlay.querySelector('#kat-hint-btn')?.addEventListener('click', () => {
    hintEl.style.display = 'block';
  });
  overlay.querySelector('#kat-close-btn')?.addEventListener('click', finishClose);
  overlay.querySelector('#kat-submit-btn')?.addEventListener('click', submit);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') submit();
    if (e.key === 'Escape') finishClose();
  });

  setTimeout(() => input.focus(), 0);
}