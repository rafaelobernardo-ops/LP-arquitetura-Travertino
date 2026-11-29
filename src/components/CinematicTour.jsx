import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { TOTAL_FRAMES, TOUR_IMAGES } from '../data/residenceData';
import { createCinemaRenderer } from '../engine/cinemaWebGL';

const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smoothstep = (e0, e1, x) => {
  const t = clamp((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};
const easeInOutSine = (t) => -(Math.cos(Math.PI * clamp(t)) - 1) / 2;
const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t), 3);

// Exact filmmaker cues along the 240-frame timeline:
// FR 001..010 (0.000 -> 0.039): Slow hypnotic gimbal dolly-in in dusk silence while Hero exits
// FR 011 (0.0418): ONLY 3rd-floor front window snaps ON with warm Pro-Mist halation
// FR 011..027 (0.0418 -> 0.1088): Slow deliberate filmmaker approach + subtle upward gaze
// FR 027 (0.1088) -> FR 240 (1.000): Speed-ramped upward filmmaker crane/tilt transitions
//   through Living -> Kitchen -> Spa Bathroom -> Master Suite!
const HERO_EXIT_END = 0.039;
const LIGHT_SNAP_START = 10 / (TOTAL_FRAMES - 1); // FR 011 (~0.0418)
const LIGHT_SNAP_END = LIGHT_SNAP_START + 0.0055;
const FRAME_27_PROGRESS = 26 / (TOTAL_FRAMES - 1); // FR 027 (~0.1088)

// Ordered cinema reel beats & their upward crane transition windows
const TRANSITIONS = [
  { start: FRAME_27_PROGRESS, end: 0.195 }, // 0 -> 1: Facade cranes UP into Living Room
  { start: 0.34, end: 0.425 },              // 1 -> 2: Living cranes UP into Kitchen
  { start: 0.565, end: 0.65 },              // 2 -> 3: Kitchen cranes UP into Spa Bathroom
  { start: 0.785, end: 0.87 },              // 3 -> 4: Spa Bathroom cranes UP into Master Suite
];

const REEL_SCENES = [
  {
    // 1) Fachada (mantida conforme aprovado, zoom controlado para máxima nitidez)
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
    // 2) Sala de Estar -> foco direto na mesa de centro
    key: 'living',
    scaleStart: 1.04,
    scaleEnd: 1.32,
    focusStart: [0.51, 0.55],
    focusEnd: [0.52, 0.7],
    panDriftStart: 0.0,
    panDriftEnd: 0.0,
  },
  {
    // 3) Cozinha -> foco direto na torneira da ilha
    key: 'kitchen',
    scaleStart: 1.04,
    scaleEnd: 1.32,
    focusStart: [0.5, 0.53],
    focusEnd: [0.485, 0.575],
    panDriftStart: 0.0,
    panDriftEnd: 0.0,
  },
  {
    // 4) Sala de Banho -> foco direto nas torneiras entre a pia e o espelho
    key: 'bathroom',
    scaleStart: 1.04,
    scaleEnd: 1.32,
    focusStart: [0.52, 0.53],
    focusEnd: [0.565, 0.545],
    panDriftStart: 0.0,
    panDriftEnd: 0.0,
  },
  {
    // 5) Suíte Master -> foco direto na cama
    key: 'bedroom',
    scaleStart: 1.04,
    scaleEnd: 1.28,
    focusStart: [0.5, 0.55],
    focusEnd: [0.5, 0.66],
    panDriftStart: 0.0,
    panDriftEnd: 0.0,
  },
];

function computeFilmmakerState(p, pointerX, pointerY) {
  const lightSnap = smoothstep(LIGHT_SNAP_START, LIGHT_SNAP_END, p);
  const halationBoost =
    smoothstep(LIGHT_SNAP_START, LIGHT_SNAP_END, p) *
    (1 - smoothstep(LIGHT_SNAP_END, LIGHT_SNAP_END + 0.032, p));

  // Determine which scene or upward crane transition we are currently inside
  let activeTransIdx = -1;
  for (let i = 0; i < TRANSITIONS.length; i += 1) {
    if (p >= TRANSITIONS[i].start && p <= TRANSITIONS[i].end) {
      activeTransIdx = i;
      break;
    }
  }

  // Subtle interactive camera pan from pointer
  const px = pointerX * 0.012;
  const py = pointerY * 0.008;

  // CASE 1: Inside a razor-sharp upward vertical rise transition (A glides UP, B rises from bottom)
  if (activeTransIdx !== -1) {
    const tr = TRANSITIONS[activeTransIdx];
    const rawT = clamp((p - tr.start) / (tr.end - tr.start));
    const riseT = easeInOutSine(rawT);

    const sceneA = REEL_SCENES[activeTransIdx];
    const sceneB = REEL_SCENES[activeTransIdx + 1];

    // Outgoing shot holds its center-lower focus steadily while rising cleanly out the top
    const camA = {
      scale: sceneA.scaleEnd + riseT * 0.03,
      focusX: sceneA.focusEnd[0] + px * 0.4,
      focusY: sceneA.focusEnd[1] + py * 0.4,
      panY: sceneA.panDriftEnd,
    };

    // Incoming shot rises cleanly from bottom edge anchored on center-lower framing
    const settleT = easeOutCubic(rawT);
    const camB = {
      scale: sceneB.scaleStart + (1 - settleT) * 0.03,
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

  // CASE 2: Slow, weighty filmmaker gimbal hold / dolly inside a single architectural space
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

  // Gentle filmmaker dolly-in + slow continuous vertical rise drift inside every room
  const cam = {
    scale: lerp(scene.scaleStart, scene.scaleEnd, localT),
    focusX: lerp(scene.focusStart[0], scene.focusEnd[0], localT) + px,
    focusY: lerp(scene.focusStart[1], scene.focusEnd[1], localT) + py,
    panY: lerp(scene.panDriftStart, scene.panDriftEnd, localT),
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
  const lightFlashRef = useRef(null);
  const progressFillRef = useRef(null);

  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const [showChapterCard, setShowChapterCard] = useState(false);
  const [autoTourActive, setAutoTourActive] = useState(false);

  const autoTourRef = useRef(false);
  const smoothProgressRef = useRef(0);
  const targetProgressRef = useRef(0);

  useEffect(() => {
    autoTourRef.current = autoTourActive;
  }, [autoTourActive]);

  useEffect(() => {
    const track = trackRef.current;
    const canvas = canvasRef.current;
    if (!track || !canvas) return undefined;

    const renderer = createCinemaRenderer(canvas);
    const fallbackCtx = renderer ? null : canvas.getContext('2d', { alpha: false });
    const fallbackImages = {};

    let loadedCount = 0;
    let ready = false;

    let viewportW = window.innerWidth;
    let viewportH = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    let pointerX = 0;
    let pointerY = 0;
    let smoothPointerX = 0;
    let smoothPointerY = 0;
    let lastFrameTime = performance.now();
    const startTime = lastFrameTime;
    let rafId = 0;

    let lastChapterIdx = -1;
    let lastShowCard = false;
    let lastPastTour = false;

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

      const state = computeFilmmakerState(p, smoothPointerX, smoothPointerY);

      if (renderer) {
        renderer.draw({
          ...state,
          time: elapsedSec,
        });
      } else {
        drawFallback(state);
      }

      // Localized warm 2700K glow surge right when 3rd-floor lights ignite at FR 011
      if (lightFlashRef.current) {
        lightFlashRef.current.style.opacity = (state.halationBoost * 0.42).toFixed(3);
      }

      // Hero card exits cleanly right before FR 011
      if (heroIntroRef.current) {
        const introFade = 1 - smoothstep(0.006, HERO_EXIT_END, p);
        heroIntroRef.current.style.opacity = introFade.toFixed(3);
        heroIntroRef.current.style.transform = `translateY(${((1 - introFade) * -36).toFixed(1)}px)`;
        heroIntroRef.current.style.pointerEvents = introFade > 0.15 ? 'auto' : 'none';
      }

      if (progressFillRef.current) {
        progressFillRef.current.style.width = `${(clamp(p) * 100).toFixed(2)}%`;
      }

      // Show minimal subtitle ONLY after Residência Travertino title exits at FR 011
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

    const syncScroll = () => {
      const rect = track.getBoundingClientRect();
      const maxScroll = Math.max(1, track.offsetHeight - window.innerHeight);
      targetProgressRef.current = clamp(-rect.top / maxScroll, 0, 1);

      const pastTour = rect.bottom <= 84;
      if (pastTour !== lastPastTour) {
        lastPastTour = pastTour;
        onPastTourChange(pastTour);
      }
    };

    const onPointerMove = (e) => {
      pointerX = (e.clientX / viewportW - 0.5) * 2;
      pointerY = (e.clientY / viewportH - 0.5) * 2;
    };

    const stopOnUserInput = () => {
      if (autoTourRef.current) {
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
          renderFrame(smoothProgressRef.current, (performance.now() - startTime) / 1000);
        }
      };
    });

    const animate = (now) => {
      const dt = Math.min((now - lastFrameTime) / 1000, 0.05);
      lastFrameTime = now;

      if (autoTourRef.current) {
        const maxScroll = Math.max(1, track.offsetHeight - window.innerHeight);
        // 4 seconds per photo across 5 architectural spaces (20 seconds total)
        const nextY = window.scrollY + (maxScroll / 20) * dt;
        if (nextY >= maxScroll) {
          window.scrollTo(0, maxScroll);
          setAutoTourActive(false);
        } else {
          window.scrollTo(0, nextY);
        }
        syncScroll();
      }

      // Weighty Steadicam inertia so every mouse wheel scroll feels like a real cinema gimbal
      const damping = 1 - Math.exp(-5.4 * dt);
      smoothProgressRef.current = lerp(smoothProgressRef.current, targetProgressRef.current, damping);
      smoothPointerX = lerp(smoothPointerX, pointerX, 1 - Math.exp(-3.2 * dt));
      smoothPointerY = lerp(smoothPointerY, pointerY, 1 - Math.exp(-3.2 * dt));

      renderFrame(smoothProgressRef.current, (now - startTime) / 1000);
      rafId = requestAnimationFrame(animate);
    };

    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('scroll', syncScroll, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('wheel', stopOnUserInput, { passive: true });
    window.addEventListener('touchstart', stopOnUserInput, { passive: true });

    syncScroll();
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('scroll', syncScroll);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('wheel', stopOnUserInput);
      window.removeEventListener('touchstart', stopOnUserInput);
      if (renderer) renderer.destroy();
    };
  }, [chapters, onPastTourChange]);

  const jumpToProgress = (p) => {
    const track = trackRef.current;
    if (!track) return;
    setAutoTourActive(false);
    const maxScroll = Math.max(1, track.offsetHeight - window.innerHeight);
    window.scrollTo({
      top: Math.round(track.offsetTop + clamp(p, 0, 1) * maxScroll),
      behavior: 'smooth',
    });
  };

  const toggleAutoTour = () => {
    const track = trackRef.current;
    if (!track) return;
    if (autoTourActive) {
      setAutoTourActive(false);
      return;
    }
    const maxScroll = Math.max(1, track.offsetHeight - window.innerHeight);
    if (window.scrollY >= maxScroll - 24) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      smoothProgressRef.current = 0;
      targetProgressRef.current = 0;
    }
    setAutoTourActive(true);
  };

  const handleScrubBarClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const p = clamp((e.clientX - rect.left) / rect.width, 0, 1);
    jumpToProgress(p);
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

        {/* Minimal Opening Cinema Title (Pure architectural film framing — details live at the end) */}
        <div ref={heroIntroRef} className="hero-intro hero-intro-minimal">
          <span className="hero-kicker-minimal">ATELIER VÉRTICE · 680 M²</span>
          <h1 className="hero-title hero-title-minimal">
            Residência <em>Travertino</em>
          </h1>
          <span className="hero-scroll-hint">Role para iniciar</span>
        </div>

        {/* Whisper-Quiet Editorial Subtitle (Appears ONLY from FR 011 onward, never clutters the architecture) */}
        <div className="tour-hud-bottom">
          <div className="chapter-card-slot">
            {showChapterCard && (
              <div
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

        {/* Clickable Bottom Hairline Progress */}
        <div
          className="tour-progress-bar"
          role="slider"
          aria-label="Linha do tempo do tour arquitetônico"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(((activeChapterIdx + 1) / chapters.length) * 100)}
          tabIndex={0}
          onClick={handleScrubBarClick}
        >
          <div ref={progressFillRef} className="tour-progress-fill" />
        </div>
      </div>
    </section>
  );
}
