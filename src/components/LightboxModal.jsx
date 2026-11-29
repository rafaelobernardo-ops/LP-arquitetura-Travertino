import { useCallback, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { gsap } from '../engine/gsapSetup';

// Apple WWDC Designing Fluid Interfaces momentum projection (decelerationRate = 0.992)
function projectMomentum(velocityPxPerSec, decelerationRate = 0.992) {
  return (velocityPxPerSec / 1000) * decelerationRate / (1 - decelerationRate);
}

// Apple progressive rubber-band damping
function rubberband(delta, dimension, constant = 0.55) {
  return (delta * dimension * constant) / (dimension + constant * Math.abs(delta));
}

export function LightboxModal({ plates, activeIndex, onClose, onNavigate }) {
  const backdropRef = useRef(null);
  const figureRef = useRef(null);
  const dragStateRef = useRef({
    dragging: false,
    pointerId: null,
    startX: 0,
    lastX: 0,
    lastTime: 0,
    velocityX: 0,
  });
  const isClosingRef = useRef(false);

  // Symmetric Apple-style materialize exit before calling onClose
  const handleClose = useCallback(() => {
    if (isClosingRef.current) return;
    isClosingRef.current = true;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const tl = gsap.timeline({
      onComplete: () => {
        isClosingRef.current = false;
        onClose();
      },
    });

    tl.to(figureRef.current, {
      autoAlpha: 0,
      scale: prefersReduced ? 1 : 0.94,
      y: prefersReduced ? 0 : 12,
      duration: prefersReduced ? 0.16 : 0.24,
      ease: 'power2.in',
    }).to(
      backdropRef.current,
      {
        autoAlpha: 0,
        duration: prefersReduced ? 0.16 : 0.22,
        ease: 'power2.out',
      },
      '<0.04',
    );
  }, [onClose]);

  // Materialize enter animation on open
  useEffect(() => {
    if (activeIndex === null) return undefined;
    isClosingRef.current = false;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    gsap.fromTo(
      backdropRef.current,
      { autoAlpha: 0 },
      { autoAlpha: 1, duration: prefersReduced ? 0.18 : 0.3, ease: 'power2.out' },
    );

    gsap.fromTo(
      figureRef.current,
      {
        autoAlpha: 0,
        scale: prefersReduced ? 1 : 0.94,
        y: prefersReduced ? 0 : 16,
      },
      {
        autoAlpha: 1,
        scale: 1,
        y: 0,
        duration: prefersReduced ? 0.18 : 0.42,
        ease: 'power3.out',
        clearProps: 'transform',
      },
    );

    const onKeyDown = (e) => {
      if (e.key === 'Escape') handleClose();
      if (e.key === 'ArrowLeft') onNavigate(activeIndex - 1);
      if (e.key === 'ArrowRight') onNavigate(activeIndex + 1);
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeIndex !== null]); // eslint-disable-line react-hooks/exhaustive-deps

  // Subtle critically damped plate cross-settle on slide navigation
  useEffect(() => {
    if (activeIndex === null || !figureRef.current) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    gsap.fromTo(
      figureRef.current,
      { autoAlpha: 0.72, x: 0, scale: prefersReduced ? 1 : 0.985 },
      {
        autoAlpha: 1,
        x: 0,
        scale: 1,
        duration: prefersReduced ? 0.16 : 0.34,
        ease: 'power3.out',
        clearProps: 'transform',
      },
    );
  }, [activeIndex]);

  if (activeIndex === null) return null;

  const plate = plates[activeIndex];
  if (!plate) return null;

  // 1:1 Pointer-capture swipe gesture with momentum projection (apple-design §2, §5, §6, §9)
  const onPointerDown = (e) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    gsap.killTweensOf(figureRef.current);
    dragStateRef.current = {
      dragging: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      lastX: e.clientX,
      lastTime: performance.now(),
      velocityX: 0,
    };
  };

  const onPointerMove = (e) => {
    const state = dragStateRef.current;
    if (!state.dragging || !figureRef.current) return;
    const now = performance.now();
    const dt = Math.max(8, now - state.lastTime) / 1000;
    const instantVel = (e.clientX - state.lastX) / dt;
    state.velocityX = state.velocityX * 0.5 + instantVel * 0.5;
    state.lastX = e.clientX;
    state.lastTime = now;

    const rawDelta = e.clientX - state.startX;
    // Apply subtle Apple rubber-banding beyond 160px
    const visualX =
      Math.abs(rawDelta) > 140
        ? Math.sign(rawDelta) * (140 + rubberband(Math.abs(rawDelta) - 140, 320))
        : rawDelta;

    gsap.set(figureRef.current, { x: visualX });
  };

  const onPointerUp = (e) => {
    const state = dragStateRef.current;
    if (!state.dragging) return;
    state.dragging = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    const delta = e.clientX - state.startX;
    const projected = delta + projectMomentum(state.velocityX, 0.992);

    if (projected < -110) {
      onNavigate(activeIndex + 1);
    } else if (projected > 110) {
      onNavigate(activeIndex - 1);
    } else if (figureRef.current) {
      // Critically damped spring-back when swipe doesn't commit
      gsap.to(figureRef.current, {
        x: 0,
        duration: 0.38,
        ease: 'power3.out',
        clearProps: 'transform',
      });
    }
  };

  return (
    <div
      ref={backdropRef}
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={plate.title}
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <button
        type="button"
        className="lightbox-close"
        aria-label="Fechar visualização"
        onClick={handleClose}
      >
        <X size={18} />
      </button>

      <button
        type="button"
        className="lightbox-nav lightbox-prev"
        aria-label="Prancha anterior"
        onClick={() => onNavigate(activeIndex - 1)}
      >
        <ChevronLeft size={22} />
      </button>

      <figure
        ref={figureRef}
        className="lightbox-figure"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <img src={plate.src} alt={plate.alt} draggable={false} />
        <figcaption className="lightbox-caption">
          <span>
            {plate.num} / {String(plates.length).padStart(2, '0')} · {plate.category}
          </span>
          <strong>{plate.title}</strong>
          <p>{plate.desc}</p>
        </figcaption>
      </figure>

      <button
        type="button"
        className="lightbox-nav lightbox-next"
        aria-label="Próxima prancha"
        onClick={() => onNavigate(activeIndex + 1)}
      >
        <ChevronRight size={22} />
      </button>
    </div>
  );
}
