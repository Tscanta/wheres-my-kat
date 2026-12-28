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

export const SCENE_1_TEXT = [
  "It's been about a week since Beni vanished. My room feels suffocating.",
  '',
  'It feels like my heart has had a hole permanently drilled through it.',
  '',
  "Her smell still lingers in the room. It comforts me, but at the same time, it kills me from the inside, knowing I might never see her again.",
  '',
  "I haven't cleaned my room in weeks, and I don't plan to either. I can't muster up the courage to clean the fur that still lies on the carpet. It's the only closeness I have left.",
].join('\n');

export const SCENE_2_TEXT = [
  "A few years ago, I left my home and moved to a very different place, far away. I didn't know anyone there. On top of that, I lived alone.",
  '',
  'I had a really hard time making friends. And on top of all that, my engineering studies had me exhausted all day. I was drained.',
  '',
  'One day, a strange creature knocked on my window. It was a pretty grey cat. I opened the window, and she started coming in every day.',
  '',
  'I started feeding her, and eventually, I gave her the name Beni.',
].join('\n');

export const SCENE_3_TEXT = [
  'I suffer from anxiety and have a very hard time opening up about my feelings. But when I was with her, I felt really comfortable.',
  '',
  'I even brought her to my graduation. I still look at that picture, pick it up, and smile.',
  '',
  'How stupid was that? Bringing a cat to your graduation, huh?',
].join('\n');

export const SCENE_4_TEXT = [
  'A few weeks back, she randomly disappeared. I had no idea what to do.',
  '',
  'For a few days, I dreaded everything and stayed locked up in my room. But then I decided there was no use in doing that. I had to find her.',
  '',
  "So I went out. I searched for her everywhere. My friends kindly helped me search, but we couldn't find her.",
  '',
  'I printed out some missing posters and stuck them on every wall I could find.',
  '',
  'Empty walls, glaring back at me.',
  '',
  'No sign of her.',
].join('\n');

export const SCENE_5_TEXT = [
  'I had given her a collar once. It had her name on it, along with a tracking system.',
  '',
  'The tracker had been dead since forever, but one day, I received a notification on my phone.',
  '',
  'A signal. Somewhere.',
  '',
  'Her tracker had suddenly become active for approximately two seconds.',
  '',
  'I had to find out where it came from.',
].join('\n');

export const SCENE_6_TEXT = [
  'I tracked down the location and came across an old, abandoned building.',
  '',
  'It looked completely deserted from the outside. It was scary, but I was sure the signal was coming from somewhere inside.',
  '',
  "I had to check it out. Otherwise, I wouldn't be able to live with myself.",
  '',
  "I had the chance to find her, and I couldn't let it slip away.",
  '',
  'So, I entered the building.',
  '',
  'Scared.',
].join('\n');

export const DEFAULT_INTRO_SLIDES: CutsceneSlide[] = [
  {
    src: 'assets/cutscenes/scene1.jpg',
    durationMs: 26000,
    fadeInMs: 2400,
    fadeOutMs: 1800,
    typewriterMs: 24,
    caption: SCENE_1_TEXT,
  },
  {
    src: 'assets/cutscenes/scene2.jpg',
    durationMs: 22000,
    fadeInMs: 1400,
    fadeOutMs: 1600,
    typewriterMs: 24,
    caption: SCENE_2_TEXT,
  },
  {
    src: 'assets/cutscenes/scene3.jpg',
    durationMs: 18000,
    fadeInMs: 1400,
    fadeOutMs: 1600,
    typewriterMs: 24,
    caption: SCENE_3_TEXT,
  },
  {
    src: 'assets/cutscenes/scene4.jpg',
    durationMs: 22000,
    fadeInMs: 1400,
    fadeOutMs: 1600,
    typewriterMs: 24,
    caption: SCENE_4_TEXT,
  },
  {
    src: 'assets/cutscenes/scene5.jpg',
    durationMs: 18000,
    fadeInMs: 1400,
    fadeOutMs: 1600,
    typewriterMs: 24,
    caption: SCENE_5_TEXT,
  },
  {
    src: 'assets/cutscenes/scene6.jpg',
    durationMs: 20000,
    fadeInMs: 1400,
    fadeOutMs: 1800,
    typewriterMs: 24,
    caption: SCENE_6_TEXT,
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
      user-select: none;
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
      opacity: 0.45;
    }

    #cutscene-image-wrap .kat-cs-img.is-fading {
      opacity: 0;
      transition: opacity var(--cs-fade-out, 1600ms) ease, transform 9000ms ease-out;
    }

    #cutscene-image-wrap .kat-cs-stage {
      position: relative;
      z-index: 2;
      width: min(92vw, 880px);
      min-height: min(62vh, 440px);
      max-height: 78vh;
      overflow-y: auto;
      border-top: 2px solid rgba(226, 214, 190, 0.65);
      border-bottom: 2px solid rgba(226, 214, 190, 0.65);
      padding: 36px 42px;
      background: rgba(6, 12, 24, 0.42);
      backdrop-filter: blur(2px);
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
      opacity: 1;
      pointer-events: none;
    }

    #cutscene-image-wrap .kat-cs-stage::before,
    #cutscene-image-wrap .kat-cs-stage::after {
      content: "◇";
      position: sticky;
      left: 50%;
      transform: translateX(-50%);
      color: #e6dcc8;
      font-size: 16px;
      line-height: 1;
      text-shadow: 0 0 10px #000;
      flex-shrink: 0;
    }

    #cutscene-image-wrap .kat-cs-stage::before {
      top: 0;
      margin-bottom: 18px;
    }

    #cutscene-image-wrap .kat-cs-stage::after {
      bottom: 0;
      margin-top: auto;
      padding-top: 18px;
    }

    #cutscene-image-wrap .kat-cs-caption {
      color: #f5efe2;
      font-size: clamp(1.05rem, 1.9vw, 1.38rem);
      line-height: 1.75;
      letter-spacing: 0.04em;
      text-align: left;
      white-space: pre-line;
      text-shadow: 0 2px 12px rgba(0, 0, 0, 0.95);
    }

    #cutscene-image-wrap .kat-cs-skip {
      position: absolute;
      top: 24px;
      right: 28px;
      z-index: 5;
      appearance: none;
      background: rgba(6, 12, 24, 0.65);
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
    const typewriterMs = slide.typewriterMs ?? 24;

    img.style.setProperty('--cs-fade-in', `${fadeInMs}ms`);
    img.style.setProperty('--cs-fade-out', `${fadeOutMs}ms`);

    img.classList.remove('is-visible', 'is-dimmed', 'is-fading');
    stage.scrollTop = 0;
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
      }, 1200);
    } else {
      dimTimer = window.setTimeout(startCaption, 350);
    }

    const goNext = () => {
      if (finished || advancing) return;
      advancing = true;
      window.clearTimeout(dimTimer);
      window.clearTimeout(advanceTimer);
      window.clearInterval(typeInterval);

      img.classList.remove('is-visible', 'is-dimmed');
      img.classList.add('is-fading');

      nextSlideTimer = window.setTimeout(() => {
        playSlide(index + 1);
      }, fadeOutMs);
    };

    advanceTimer = window.setTimeout(goNext, durationMs);

    wrap.onclick = () => {
      if (!typingDone) {
        window.clearTimeout(dimTimer);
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