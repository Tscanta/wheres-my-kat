export interface CutsceneSlide {
  src: string;
  caption?: string;
  durationMs?: number;
  fadeInMs?: number;
  fadeOutMs?: number;
  typewriterMs?: number;
}

export interface CutsceneSequenceOptions {
  slides: CutsceneSlide[];
  playerName?: string;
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

export const unmountCutsceneSequence = unmountCutsceneImage;

export const DEFAULT_INTRO_SLIDES: CutsceneSlide[] = [
  {
    src: 'assets/cutscenes/scene1.jpg',
    durationMs: 12000,
    fadeInMs: 2400,
    fadeOutMs: 1800,
    typewriterMs: 72,
    caption:
      'Sample story — {player}: The lab lights flickered out an hour ago. Kat was sitting right here, and now only the monitors are humming.',
  },
  {
    src: 'assets/cutscenes/scene2.jpg',
    durationMs: 9500,
    fadeInMs: 1400,
    fadeOutMs: 1600,
    typewriterMs: 68,
    caption:
      'Sample story — Every corridor lock tripped at once. Something scratched against the vents before the cameras cut.',
  },
  {
    src: 'assets/cutscenes/scene3.jpg',
    durationMs: 9500,
    fadeInMs: 1400,
    fadeOutMs: 1600,
    typewriterMs: 68,
    caption:
      'Sample story — Torn notes and half-erased passcodes were left scattered across the desks.',
  },
  {
    src: 'assets/cutscenes/scene4.jpg',
    durationMs: 9500,
    fadeInMs: 1400,
    fadeOutMs: 1600,
    typewriterMs: 68,
    caption:
      'Sample story — In the dark, pairs of yellow eyes blinked back from the shelves.',
  },
  {
    src: 'assets/cutscenes/scene5.jpg',
    durationMs: 9500,
    fadeInMs: 1400,
    fadeOutMs: 1800,
    typewriterMs: 68,
    caption:
      'Sample story — Take a breath, {player}. The first sealed door is ahead.',
  },
];

export function mountCutsceneSequence(options: CutsceneSequenceOptions) {
  unmountCutsceneImage();

  const playerName = options.playerName?.trim() || 'Subject';
  const slides = options.slides.length ? options.slides : DEFAULT_INTRO_SLIDES;

  const style = document.createElement('style');
  style.id = 'cutscene-image-style';
  style.textContent = `
    #cutscene-image-wrap {
      position: fixed;
      inset: 0;
      z-index: 90;
      background: #000000;
      overflow: hidden;
      cursor: pointer;
      font-family: Georgia, "Times New Roman", serif;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 28px;
    }

    #cutscene-image-wrap .kat-cs-img {
      position: absolute;
      inset: 0;
      width: 100vw;
      height: 100vh;
      object-fit: cover;
      opacity: 0;
      transform: scale(1.02);
      transition: opacity var(--cs-fade-in, 1400ms) ease, transform 9000ms ease-out;
      pointer-events: none;
    }

    #cutscene-image-wrap .kat-cs-img.is-visible {
      opacity: 1;
      transform: scale(1.06);
    }

    #cutscene-image-wrap .kat-cs-img.is-dimmed {
      opacity: 0.34;
    }

    #cutscene-image-wrap .kat-cs-img.is-fading {
      opacity: 0;
      transition: opacity var(--cs-fade-out, 1600ms) ease, transform 9000ms ease-out;
    }

    #cutscene-image-wrap .kat-cs-stage {
      position: relative;
      z-index: 2;
      width: min(90vw, 780px);
      border-top: 2px solid rgba(226, 214, 190, 0.65);
      border-bottom: 2px solid rgba(226, 214, 190, 0.65);
      padding: 26px 34px;
      background: rgba(6, 12, 24, 0.56);
      backdrop-filter: blur(2px);
      opacity: 0;
      transform: translateY(8px);
      transition: opacity 700ms ease, transform 700ms ease;
      pointer-events: none;
    }

    #cutscene-image-wrap .kat-cs-stage::before,
    #cutscene-image-wrap .kat-cs-stage::after {
      content: "◇";
      position: absolute;
      left: 50%;
      transform: translateX(-50%);
      color: #e6dcc8;
      font-size: 16px;
      line-height: 1;
      text-shadow: 0 0 10px #000;
    }

    #cutscene-image-wrap .kat-cs-stage::before { top: -9px; }
    #cutscene-image-wrap .kat-cs-stage::after { bottom: -9px; }

    #cutscene-image-wrap .kat-cs-stage.is-visible {
      opacity: 1;
      transform: translateY(0);
    }

    #cutscene-image-wrap .kat-cs-caption {
      color: #f5efe2;
      font-size: clamp(1.15rem, 2.2vw, 1.6rem);
      line-height: 1.7;
      letter-spacing: 0.05em;
      text-align: center;
      text-shadow: 0 2px 12px rgba(0, 0, 0, 0.95);
      min-height: 3.4em;
    }

    #cutscene-image-wrap .kat-cs-skip {
      position: absolute;
      top: 24px;
      right: 28px;
      z-index: 5;
      appearance: none;
      background: rgba(6, 12, 24, 0.72);
      border: 1px solid rgba(226, 214, 190, 0.55);
      color: #e6dcc8;
      font-family: Georgia, "Times New Roman", serif;
      font-size: 0.85rem;
      font-weight: 700;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      padding: 8px 16px;
      cursor: pointer;
      transition: background 120ms ease, color 120ms ease, border-color 120ms ease;
    }

    #cutscene-image-wrap .kat-cs-skip:hover,
    #cutscene-image-wrap .kat-cs-skip:focus-visible {
      outline: none;
      background: #f3ead8;
      color: #241c12;
      border-color: #9e8762;
    }
  `;
  document.head.appendChild(style);

  const wrap = document.createElement('div');
  wrap.id = 'cutscene-image-wrap';

  const img = document.createElement('img');
  img.className = 'kat-cs-img';
  img.alt = 'Cutscene';

  const stage = document.createElement('div');
  stage.className = 'kat-cs-stage';

  const captionEl = document.createElement('div');
  captionEl.className = 'kat-cs-caption';

  const skipBtn = document.createElement('button');
  skipBtn.type = 'button';
  skipBtn.className = 'kat-cs-skip';
  skipBtn.textContent = 'Skip All ▸▸';

  stage.appendChild(captionEl);
  wrap.append(img, stage, skipBtn);
  document.body.appendChild(wrap);

  let index = 0;
  let finished = false;
  let dimTimer: number | undefined;
  let advanceTimer: number | undefined;
  let nextSlideTimer: number | undefined;
  let typeInterval: number | undefined;
  let fullCaption = '';
  let typingDone = true;
  let advancing = false;

  const clearTimers = () => {
    window.clearTimeout(dimTimer);
    window.clearTimeout(advanceTimer);
    window.clearTimeout(nextSlideTimer);
    window.clearInterval(typeInterval);
  };

  const finish = () => {
    if (finished) return;
    finished = true;
    clearTimers();
    unmountCutsceneImage();
    options.onComplete();
  };

  const onSkipClick = (e: MouseEvent) => {
    e.stopPropagation();
    finish();
  };
  skipBtn.addEventListener('click', onSkipClick);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') finish();
  };
  window.addEventListener('keydown', onKeyDown);

  const playSlide = (i: number) => {
    if (finished) return;
    if (i >= slides.length) {
      finish();
      return;
    }

    index = i;
    advancing = false;
    clearTimers();

    const slide = slides[i];
    const durationMs = slide.durationMs ?? 9500;
    const fadeInMs = slide.fadeInMs ?? (i === 0 ? 2400 : 1400);
    const fadeOutMs = slide.fadeOutMs ?? (i === slides.length - 1 ? 1800 : 1600);
    const typewriterMs = slide.typewriterMs ?? 68;

    img.style.setProperty('--cs-fade-in', `${fadeInMs}ms`);
    img.style.setProperty('--cs-fade-out', `${fadeOutMs}ms`);

    img.classList.remove('is-visible', 'is-dimmed', 'is-fading');
    stage.classList.remove('is-visible');
    captionEl.textContent = '';

    img.onerror = () => {
      console.error('[Cutscene] Failed to load image:', img.src);
    };
    img.src = resolveAssetUrl(slide.src);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        img.classList.add('is-visible');
      });
    });

    fullCaption = (slide.caption ?? '').replace(/\{player\}/g, playerName);

    const startCaption = () => {
      if (finished || advancing) return;
      if (!fullCaption) {
        typingDone = true;
        return;
      }

      stage.classList.add('is-visible');
      typingDone = false;
      let charIdx = 0;

      typeInterval = window.setInterval(() => {
        charIdx++;
        captionEl.textContent = fullCaption.slice(0, charIdx);
        if (charIdx >= fullCaption.length) {
          window.clearInterval(typeInterval);
          typingDone = true;
        }
      }, typewriterMs);
    };

    if (i === 0 && fullCaption) {
      dimTimer = window.setTimeout(() => {
        img.classList.remove('is-visible');
        img.classList.add('is-dimmed');
        startCaption();
      }, Math.min(2600, Math.floor(durationMs * 0.25)));
    } else {
      dimTimer = window.setTimeout(startCaption, 600);
    }

    const goNext = () => {
      if (finished || advancing) return;
      advancing = true;
      window.clearTimeout(dimTimer);
      window.clearTimeout(advanceTimer);
      window.clearInterval(typeInterval);

      img.classList.remove('is-visible', 'is-dimmed');
      img.classList.add('is-fading');
      stage.classList.remove('is-visible');

      nextSlideTimer = window.setTimeout(() => {
        playSlide(index + 1);
      }, fadeOutMs);
    };

    advanceTimer = window.setTimeout(goNext, durationMs);

    wrap.onclick = () => {
      if (!typingDone) {
        window.clearInterval(typeInterval);
        captionEl.textContent = fullCaption;
        typingDone = true;
        return;
      }
      goNext();
    };
  };

  (wrap as unknown as { __cleanup?: () => void }).__cleanup = () => {
    clearTimers();
    wrap.onclick = null;
    skipBtn.removeEventListener('click', onSkipClick);
    window.removeEventListener('keydown', onKeyDown);
  };

  playSlide(0);
}