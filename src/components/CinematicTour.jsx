import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { TOTAL_FRAMES, TOUR_IMAGES } from '../data/residenceData';
import { createCinemaRenderer } from '../engine/cinemaWebGL';
import { gsap, ScrollTrigger, SplitText, scheduleScrollRefresh } from '../engine/gsapSetup';

const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smoothstep = (e0, e1, x) => {
  const t = clamp((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};
const easeInOutSine = (t) => -(Math.cos(Math.PI * clamp(t)) - 1) / 2;
const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t), 3);

// Exact filmmaker cues along the 240-frame timeline:
const HERO_EXIT_END = 0.039;
const LIGHT_SNAP_START = 10 / (TOTAL_FRAMES - 1); // FR 011 (~0.0418)
const LIGHT_SNAP_END = LIGHT_SNAP_START + 0.0055;
const FRAME_27_PROGRESS = 26 / (TOTAL_FRAMES - 1); // FR 027 (~0.1088)

const TRANSITIONS = [
  { start: FRAME_27_PROGRESS, end: 0.195 }, // Facade rises UP -> Living Room
  { start: 0.34, end: 0.425 },              // Living rises UP -> Kitchen
  { start: 0.565, end: 0.65 },              // Kitchen rises UP -> Spa Bathroom
  { start: 0.785, end: 0.87 },              // Spa Bathroom rises UP -> Master Suite
];

const REEL_SCENES = [
  {
    key: 'facadeOff',
    altKey: 'facadeMidLit',
    scaleStart: 1.03,
    scaleEnd: 1.24,
    focusStart: [0.5, 0.52],
    focusEnd: [0.55, 0.54],
    panDriftStart: 0.0,
    panDriftEnd: 0.01,
  },
  {
    key: 'living',
    scaleStart: 1.04,
    scaleEnd: 1.32,
    focusStart: [0.51, 0.55],
    focusEnd: [0.52, 0.7],
    panDriftStart: 0.0,
    panDriftEnd: 0.0,
  },
  {
    key: 'kitchen',
    scaleStart: 1.04,
    scaleEnd: 1.32,
    focusStart: [0.5, 0.53],
    focusEnd: [0.485, 0.575],
    panDriftStart: 0.0,
    panDriftEnd: 0.0,
  },
  {
    key: 'bathroom',
    scaleStart: 1.04,
    scaleEnd: 1.32,
    focusStart: [0.52, 0.53],
    focusEnd: [0.565, 0.545],
    panDriftStart: 0.0,
    panDriftEnd: 0.0,
  },
  {
    key: 'bedroom',
    scaleStart: 1.04,
    scaleEnd: 1.28,
    focusStart: [0.5, 0.55],
    focusEnd: [0.5, 0.66],
    panDriftStart: 0.0,
    panDriftEnd: 0.0,
  },
];

function computeFilmmakerState(p, pointerX, pointerY, reduceMotion) {
  const lightSnap = smoothstep(LIGHT_SNAP_START, LIGHT_SNAP_END, p);
  const halationBoost =
    smoothstep(LIGHT_SNAP_START, LIGHT_SNAP_END, p) *
    (1 - smoothstep(LIGHT_SNAP_END, LIGHT_SNAP_END + 0.032, p));

  let activeTransIdx = -1;
  for (let i = 0; i < TRANSITIONS.length; i += 1) {
    if (p >= TRANSITIONS[i].start && p <= TRANSITIONS[i].end) {
      activeTransIdx = i;
      break;
    }
  }

  const px = reduceMotion ? 0 : pointerX * 0.011;
  const py = reduceMotion ? 0 : pointerY * 0.007;

  if (activeTransIdx !== -1) {
    const tr = TRANSITIONS[activeTransIdx];
    const rawT = clamp((p - tr.start) / (tr.end - tr.start));
    const riseT = easeInOutSine(rawT);

    const sceneA = REEL_SCENES[activeTransIdx];
    const sceneB = REEL_SCENES[activeTransIdx + 1];

    const camA = {
      scale: reduceMotion ? 1.02 : sceneA.scaleEnd + riseT * 0.025,
      focusX: sceneA.focusEnd[0] + px * 0.4,
      focusY: sceneA.focusEnd[1] + py * 0.4,
      panY: sceneA.panDriftEnd,
    };

    const settleT = easeOutCubic(rawT);
    const camB = {
      scale: reduceMotion ? 1.02 : sceneB.scaleStart + (1 - settleT) * 0.025,
      focusX: sceneB.focusStart[0] + px * 0.4,
      focusY: sceneB.focusStart[1] + py * 0.4,
      panY: sceneB.panDriftStart,
    };

    return {
      keyA: sceneA.key,
      keyAAlt: activeTransIdx === 0 ? sceneA.altKey : sceneA.key,
      keyB: sceneB.key,
      lightSnap: activeTransIdx === 0 ? lightSnap : 0,
      halationBoost: activeTransIdx === 0 ? halationBoost : 0,
      riseT,
      camA,
      camB,
    };
  }

  let sceneIdx = 0;
  let segStart = 0;
  let segEnd = TRANSITIONS[0].start;

  for (let i = 0; i < TRANSITIONS.length; i += 1) {
    if (p > TRANSITIONS[i].end) {
      sceneIdx = i + 1;
      segStart = TRANSITIONS[i].end;
      segEnd = i + 1 < TRANSITIONS.length ? TRANSITIONS[i + 1].start : 1.0;
    }
  }

  const scene = REEL_SCENES[sceneIdx];
  const localT = easeInOutSine(clamp((p - segStart) / Math.max(0.001, segEnd - segStart)));

  const cam = {
    scale: reduceMotion ? 1.02 : lerp(scene.scaleStart, scene.scaleEnd, localT),
    focusX: lerp(scene.focusStart[0], scene.focusEnd[0], localT) + px,
    focusY: lerp(scene.focusStart[1], scene.focusEnd[1], localT) + py,
    panY: reduceMotion ? 0 : lerp(scene.panDriftStart, scene.panDriftEnd, localT),
  };

  return {
    keyA: scene.key,
    keyAAlt: sceneIdx === 0 ? scene.altKey : scene.key,
    keyB: scene.key,
    lightSnap: sceneIdx === 0 ? lightSnap : 0,
    halationBoost: sceneIdx === 0 ? halationBoost : 0,
    riseT: 0,
    camA: cam,
    camB: cam,
  };
}

export function CinematicTour({ chapters, onPastTourChange }) {
  const trackRef = useRef(null);
  const canvasRef = useRef(null);
  const heroIntroRef = useRef(null);
  const heroTitleRef = useRef(null);
  const lightFlashRef = useRef(null);
  const progressFillRef = useRef(null);
  const subtitleRef = useRef(null);

  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const [showChapterCard, setShowChapterCard] = useState(false);
  const [autoTourActive, setAutoTourActive] = useState(false);
  const [isScrubbing, setIsScrubbing] = useState(false);

  const autoTweenRef = useRef(null);
  const scrubbingRef = useRef(false);

  // Stop interruptible GSAP Auto-tour cleanly
  const stopAutoTour = () => {
    if (autoTweenRef.current) {
      autoTweenRef.current.kill();
      autoTweenRef.current = null;
    }
    setAutoTourActive(false);
  };

  // GSAP SplitText cinema title entrance (respects prefers-reduced-motion via gsap.matchMedia)
  useEffect(() => {
    const titleEl = heroTitleRef.current;
    if (!titleEl) return undefined;

    const mm = gsap.matchMedia();
    mm.add(
      {
        normalMotion: '(prefers-reduced-motion: no-preference)',
        reduceMotion: '(prefers-reduced-motion: reduce)',
      },
      (context) => {
        if (context.conditions.reduceMotion) {
          gsap.from(titleEl, { autoAlpha: 0, duration: 0.4 });
          return;
        }

        SplitText.create(titleEl, {
          type: 'lines, words',
          mask: 'lines',
          autoSplit: true,
          aria: 'auto',
          onSplit(self) {
            return gsap.from(self.words, {
              yPercent: 112,
              autoAlpha: 0,
              duration: 0.95,
              stagger: 0.07,
              ease: 'power3.out',
              delay: 0.12,
              clearProps: 'transform',
            });
          },
        });
      },
    );

    return () => mm.revert();
  }, []);

  // GSAP subtle critically damped subtitle entrance on chapter change (Apple damping 1.0 feel)
  useEffect(() => {
    const el = subtitleRef.current;
    if (!showChapterCard || !el) return undefined;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tween = gsap.fromTo(
      el,
      {
        autoAlpha: 0,
        y: prefersReduced ? 0 : 18,
      },
      {
        autoAlpha: 1,
        y: 0,
        duration: prefersReduced ? 0.25 : 0.56,
        ease: 'power3.out',
        clearProps: 'transform',
      },
    );

    return () => tween.kill();
  }, [activeChapterIdx, showChapterCard]);

  // Main GSAP ScrollTrigger + quickTo + Off-Screen Pausing WebGL Cinema Loop
  useEffect(() => {
    const track = trackRef.current;
    const canvas = canvasRef.current;
    if (!track || !canvas) return undefined;

    const renderer = createCinemaRenderer(canvas);
    const fallbackCtx = renderer ? null : canvas.getContext('2d', { alpha: false });
    const fallbackImages = {};

    let loadedCount = 0;
    let ready = false;
    let isInView = true;

    let viewportW = window.innerWidth;
    let viewportH = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    // Smooth GSAP-managed reactive proxies (per gsap-performance: quickTo avoids recreating tweens)
    const scrubProxy = { progress: 0 };
    const pointerProxy = { x: 0, y: 0 };
    const pointerXTo = gsap.quickTo(pointerProxy, 'x', { duration: 0.65, ease: 'power3.out' });
    const pointerYTo = gsap.quickTo(pointerProxy, 'y', { duration: 0.65, ease: 'power3.out' });
    const progressTo = gsap.quickTo(scrubProxy, 'progress', { duration: 0.36, ease: 'power2.out' });

    const heroYTo = heroIntroRef.current
      ? gsap.quickSetter(heroIntroRef.current, 'y', 'px')
      : null;

    const startTime = performance.now();
    let rafId = 0;

    let lastChapterIdx = -1;
    let lastShowCard = false;
    let reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotionPrefChange = (e) => {
      reduceMotion = e.matches;
    };
    motionQuery.addEventListener('change', onMotionPrefChange);

    const resizeCanvas = () => {
      viewportW = window.innerWidth;
      viewportH = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (renderer) {
        renderer.resize(viewportW, viewportH, dpr);
      } else if (fallbackCtx) {
        canvas.width = Math.round(viewportW * dpr);
        canvas.height = Math.round(viewportH * dpr);
        fallbackCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      scheduleScrollRefresh(160);
    };

    resizeCanvas();

    const drawFallback = (state) => {
      if (!fallbackCtx) return;
      const img =
        state.lightSnap > 0.5 && fallbackImages[state.keyAAlt]
          ? fallbackImages[state.keyAAlt]
          : fallbackImages[state.keyA];
      if (!img) return;
      fallbackCtx.fillStyle = '#0c0b09';
      fallbackCtx.fillRect(0, 0, viewportW, viewportH);
      const ratio = Math.max(viewportW / img.naturalWidth, viewportH / img.naturalHeight);
      const w = img.naturalWidth * ratio * state.camA.scale;
      const h = img.naturalHeight * ratio * state.camA.scale;
      fallbackCtx.drawImage(img, (viewportW - w) * 0.5, (viewportH - h) * 0.5, w, h);
    };

    const renderFrame = (p, elapsedSec) => {
      if (!ready) return;

      const state = computeFilmmakerState(p, pointerProxy.x, pointerProxy.y, reduceMotion);

      if (renderer) {
        renderer.draw({
          ...state,
          // Freeze continuous Steadicam micro-sway if user prefers reduced motion (apple-design §14)
          time: reduceMotion ? 0 : elapsedSec,
        });
      } else {
        drawFallback(state);
      }

      if (lightFlashRef.current) {
        lightFlashRef.current.style.opacity = (state.halationBoost * 0.42).toFixed(3);
      }

      if (heroIntroRef.current) {
        const introFade = 1 - smoothstep(0.006, HERO_EXIT_END, p);
        heroIntroRef.current.style.opacity = introFade.toFixed(3);
        heroIntroRef.current.style.visibility = introFade <= 0.01 ? 'hidden' : 'visible';
        if (heroYTo && !reduceMotion) heroYTo((1 - introFade) * -32);
        heroIntroRef.current.style.pointerEvents = introFade > 0.15 ? 'auto' : 'none';
      }

      // GPU-composited scaleX progress bar (zero layout width thrashing — per gsap-performance!)
      if (progressFillRef.current) {
        progressFillRef.current.style.transform = `scaleX(${clamp(p).toFixed(4)})`;
      }

      const nextShowCard = p >= LIGHT_SNAP_START;
      if (nextShowCard !== lastShowCard) {
        lastShowCard = nextShowCard;
        setShowChapterCard(nextShowCard);
      }

      let nextChapter = chapters.findIndex((c) => p >= c.start && p < c.end);
      if (nextChapter === -1) nextChapter = p < chapters[0].start ? 0 : chapters.length - 1;
      if (nextChapter !== lastChapterIdx) {
        lastChapterIdx = nextChapter;
        setActiveChapterIdx(nextChapter);
      }
    };

    // GSAP ScrollTrigger drives scroll progress & pauses GPU loop when scrolled off-screen
    const st = ScrollTrigger.create({
      trigger: track,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate(self) {
        // When user drags scrubber 1:1, respond with zero latency; otherwise silky inertia
        if (scrubbingRef.current || reduceMotion) {
          scrubProxy.progress = self.progress;
        } else {
          progressTo(self.progress);
        }
      },
      onEnter() {
        isInView = true;
        onPastTourChange(false);
      },
      onEnterBack() {
        isInView = true;
        onPastTourChange(false);
      },
      onLeave() {
        isInView = false;
        onPastTourChange(true);
      },
    });

    const onPointerMove = (e) => {
      if (!isInView || reduceMotion) return;
      pointerXTo((e.clientX / viewportW - 0.5) * 2);
      pointerYTo((e.clientY / viewportH - 0.5) * 2);
    };

    // Interruptible Auto-tour immediately yields to user wheel/touch (apple-design §3)
    const onUserInterrupt = () => {
      if (autoTweenRef.current) {
        autoTweenRef.current.kill();
        autoTweenRef.current = null;
        setAutoTourActive(false);
      }
    };

    // Preload all 6 textures into GPU memory
    const entries = Object.entries(TOUR_IMAGES);
    entries.forEach(([key, src]) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = src;
      img.onload = () => {
        if (renderer) {
          renderer.uploadTexture(key, img);
        } else {
          fallbackImages[key] = img;
        }
        loadedCount += 1;
        if (loadedCount === entries.length) {
          ready = true;
          renderFrame(scrubProxy.progress, (performance.now() - startTime) / 1000);
        }
      };
    });

    const tick = (now) => {
      if (isInView && ready) {
        renderFrame(scrubProxy.progress, (now - startTime) / 1000);
      }
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('wheel', onUserInterrupt, { passive: true });
    window.addEventListener('touchstart', onUserInterrupt, { passive: true });

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      st.kill();
      gsap.killTweensOf(scrubProxy);
      gsap.killTweensOf(pointerProxy);
      if (autoTweenRef.current) autoTweenRef.current.kill();
      motionQuery.removeEventListener('change', onMotionPrefChange);
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('wheel', onUserInterrupt);
      window.removeEventListener('touchstart', onUserInterrupt);
      if (renderer) renderer.destroy();
    };
  }, [chapters, onPastTourChange]);

  // Interruptible GSAP ScrollToPlugin Auto-Tour: 4 seconds per photo (20s total)
  const toggleAutoTour = () => {
    const track = trackRef.current;
    if (!track) return;

    if (autoTourActive) {
      stopAutoTour();
      return;
    }

    const maxScroll = Math.max(1, track.offsetHeight - window.innerHeight);
    let currentY = window.scrollY;

    if (currentY >= maxScroll - 24) {
      window.scrollTo(0, 0);
      currentY = 0;
    }

    const remainingRatio = clamp(1 - currentY / maxScroll, 0.05, 1);
    const totalDuration = 20 * remainingRatio; // 4s x 5 photos = 20s full reel

    setAutoTourActive(true);
    autoTweenRef.current = gsap.to(window, {
      duration: totalDuration,
      scrollTo: { y: maxScroll },
      ease: 'none',
      autoKill: true,
      onComplete: () => {
        autoTweenRef.current = null;
        setAutoTourActive(false);
      },
      onInterrupt: () => {
        autoTweenRef.current = null;
        setAutoTourActive(false);
      },
    });
  };

  // Apple Fluid Direct Manipulation: 1:1 Pointer Capture Scrubbing on bottom timeline bar
  const seekFromClientX = (barEl, clientX) => {
    const track = trackRef.current;
    if (!track || !barEl) return;
    const rect = barEl.getBoundingClientRect();
    const p = clamp((clientX - rect.left) / rect.width, 0, 1);
    const maxScroll = Math.max(1, track.offsetHeight - window.innerHeight);
    window.scrollTo(0, Math.round(track.offsetTop + p * maxScroll));
  };

  const handleScrubPointerDown = (e) => {
    stopAutoTour();
    e.currentTarget.setPointerCapture(e.pointerId);
    scrubbingRef.current = true;
    setIsScrubbing(true);
    seekFromClientX(e.currentTarget, e.clientX);
  };

  const handleScrubPointerMove = (e) => {
    if (!scrubbingRef.current) return;
    seekFromClientX(e.currentTarget, e.clientX);
  };

  const handleScrubPointerUp = (e) => {
    if (!scrubbingRef.current) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    scrubbingRef.current = false;
    setIsScrubbing(false);
  };

  const currentChapter = chapters[activeChapterIdx] || chapters[0];

  return (
    <section
      id="tour"
      ref={trackRef}
      className="tour-track"
      aria-label="Tour cinematográfico pela Residência Travertino"
    >
      <div className="tour-sticky">
        <canvas
          ref={canvasRef}
          className="tour-canvas"
          aria-label="Sequência cinematográfica interativa em WebGL da Residência Travertino"
        />

        <div className="tour-vignette" aria-hidden="true" />
        <div ref={lightFlashRef} className="tour-light-flash" aria-hidden="true" />

        {/* Minimal Opening Cinema Title (GSAP SplitText masked reveal) */}
        <div ref={heroIntroRef} className="hero-intro hero-intro-minimal">
          <span className="hero-kicker-minimal">ATELIER VÉRTICE · 680 M²</span>
          <h1 ref={heroTitleRef} className="hero-title hero-title-minimal">
            Residência <em>Travertino</em>
          </h1>
          <span className="hero-scroll-hint">Role para iniciar</span>
        </div>

        {/* Whisper-Quiet Editorial Subtitle (Appears ONLY from FR 011 onward) */}
        <div className="tour-hud-bottom">
          <div className="chapter-card-slot">
            {showChapterCard && (
              <div
                ref={subtitleRef}
                key={currentChapter.id}
                className="cinema-subtitle"
                aria-live="polite"
              >
                <h2 className="cinema-subtitle-title">{currentChapter.title}</h2>
                <p className="cinema-subtitle-line">{currentChapter.line}</p>
              </div>
            )}
          </div>

          <div className="tour-controls">
            <button
              type="button"
              className={`tour-control-btn ${autoTourActive ? 'is-playing' : ''}`}
              aria-pressed={autoTourActive}
              onClick={toggleAutoTour}
            >
              {autoTourActive ? <Pause size={13} /> : <Play size={13} />}
              <span>{autoTourActive ? 'Pausar' : 'Auto-tour'}</span>
            </button>
          </div>
        </div>

        {/* Direct-Manipulation 1:1 Pointer-Capture Timeline Scrubber (scaleX GPU composited) */}
        <div
          className={`tour-progress-bar ${isScrubbing ? 'is-scrubbing' : ''}`}
          role="slider"
          aria-label="Linha do tempo interativa do tour arquitetônico"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(((activeChapterIdx + 1) / chapters.length) * 100)}
          tabIndex={0}
          onPointerDown={handleScrubPointerDown}
          onPointerMove={handleScrubPointerMove}
          onPointerUp={handleScrubPointerUp}
          onPointerCancel={handleScrubPointerUp}
        >
          <div ref={progressFillRef} className="tour-progress-fill" />
        </div>
      </div>
    </section>
  );
}
