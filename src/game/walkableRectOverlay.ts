import Phaser from 'phaser';
import type { RectBox } from './theArchiveLayout';

export interface WalkableRectController {
  setRects: (rects: RectBox[]) => void;
  setVisible: (visible: boolean) => void;
  toggle: () => boolean;
  isVisible: () => boolean;
  destroy: () => void;
}

const WALK_FILL_COLOR = 0x38bdf8;
const WALK_BORDER_COLOR = 0x7dd3fc;

export function createWalkableRectOverlay(scene: Phaser.Scene): WalkableRectController {
  const graphics = scene.add.graphics().setDepth(95);
  let rects: RectBox[] = [];
  let visible = true;

  const redraw = () => {
    graphics.clear();

    if (!visible || rects.length === 0) {
      graphics.setVisible(false);
      return;
    }

    graphics.setVisible(true);

    for (const r of rects) {
      graphics.fillStyle(WALK_FILL_COLOR, 0.28);
      graphics.fillRect(r.x, r.y, r.width, r.height);

      graphics.lineStyle(2, WALK_BORDER_COLOR, 1);
      graphics.strokeRect(r.x, r.y, r.width, r.height);
    }
  };

  return {
    setRects(nextRects: RectBox[]) {
      rects = nextRects;
      redraw();
    },
    setVisible(nextVisible: boolean) {
      visible = nextVisible;
      redraw();
    },
    toggle() {
      visible = !visible;
      redraw();
      return visible;
    },
    isVisible() {
      return visible;
    },
    destroy() {
      graphics.destroy();
    },
  };
}