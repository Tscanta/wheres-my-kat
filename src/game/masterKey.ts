import type { PuzzleData } from './types';

export interface MasterKeyController {
  isEnabled: () => boolean;
  setEnabled: (enabled: boolean) => void;
  toggle: () => void;
  formatAnswer: (puzzle: PuzzleData) => string | null;
  destroy: () => void;
}

let globalMasterKeyEnabled = false;
let activeController: MasterKeyController | null = null;

export function getPuzzleAnswer(puzzle: PuzzleData): string | null {
  const p = puzzle as unknown as Record<string, unknown>;
  for (const key of ['answer', 'solution', 'code', 'key', 'correctAnswer', 'expected']) {
    const val = p[key];
    if (typeof val === 'string' && val.trim()) return val.trim();
    if (typeof val === 'number') return String(val);
  }
  if (Array.isArray(p.options) && typeof p.correctIndex === 'number') {
    const opt = p.options[p.correctIndex];
    if (opt !== undefined) return String(opt);
  }
  return null;
}

export function mountMasterKey(opts?: {
  onJumpNextRoom?: () => void;
  onToggle?: (enabled: boolean) => void;
}): MasterKeyController {
  unmountMasterKey();

  // Floating HUD button intentionally removed so Master Key lives inside Options -> Dev Mode.
  const setEnabled = (enabled: boolean) => {
    globalMasterKeyEnabled = Boolean(enabled);
    opts?.onToggle?.(globalMasterKeyEnabled);
  };

  const toggle = () => {
    setEnabled(!globalMasterKeyEnabled);
  };

  const controller: MasterKeyController = {
    isEnabled: () => globalMasterKeyEnabled,
    setEnabled,
    toggle,
    formatAnswer: (puzzle) => getPuzzleAnswer(puzzle),
    destroy: () => {
      if (activeController === controller) {
        activeController = null;
      }
    },
  };

  activeController = controller;
  return controller;
}

export function unmountMasterKey() {
  document.getElementById('kat-master-key-bar')?.remove();
  activeController = null;
}