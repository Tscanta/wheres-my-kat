export interface CutsceneImageOptions {
  src: string;
  durationMs?: number;
  onComplete: () => void;
}

export function isImageMedia(src: string): boolean {
  return /\.(png|jpe?g|webp|gif|avif)(\?.*)?$/i.test(src);
}

export function resolveAssetUrl(src: string): string {
  if (/^(https?:|data:|blob:)/i.test(src)) return src;
  const clean = src.replace(/^\/+/, '');
  return `${import.meta.env.BASE_URL}${clean}`;
}

export function unmountCutsceneImage() {
  const existing = document.getElementById('cutscene-image-wrap') as
    | (HTMLDivElement & { __cleanup?: () => void })
    | null;
  existing?.__cleanup?.();
  existing?.remove();
  document.getElementById('cutscene-image-style')?.remove();
}

export function mountCutsceneImage(options: CutsceneImageOptions) {
  unmountCutsceneImage();

  const durationMs = options.durationMs ?? 5000;

  const style = document.createElement('style');
  style.id = 'cutscene-image-style';
  style.textContent = `
    #cutscene-image-wrap {
      position: fixed;
      inset: 0;
      z-index: 50;
      background: #000000;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      cursor: pointer;
    }

    #cutscene-image-wrap img {
      width: 100vw;
      height: 100vh;
      object-fit: cover;
      opacity: 0;
      transform: scale(1.02);
      animation: katCutsceneFade 650ms ease forwards, katCutsceneDrift ${durationMs}ms ease-out forwards;
    }

    @keyframes katCutsceneFade {
      to { opacity: 1; }
    }

    @keyframes katCutsceneDrift {
      from { transform: scale(1.02); }
      to { transform: scale(1.08); }
    }
  `;
  document.head.appendChild(style);

  const wrap = document.createElement('div');
  wrap.id = 'cutscene-image-wrap';

  const img = document.createElement('img');
  img.src = resolveAssetUrl(options.src);
  img.alt = 'Cutscene';
  wrap.appendChild(img);
  document.body.appendChild(wrap);

  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    unmountCutsceneImage();
    options.onComplete();
  };

  const timer = window.setTimeout(finish, durationMs);
  wrap.addEventListener('click', finish, { once: true });

  (wrap as unknown as { __cleanup?: () => void }).__cleanup = () => {
    window.clearTimeout(timer);
    wrap.removeEventListener('click', finish);
  };
}