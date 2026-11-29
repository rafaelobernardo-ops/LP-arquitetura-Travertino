import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

export function LightboxModal({ plates, activeIndex, onClose, onNavigate }) {
  useEffect(() => {
    if (activeIndex === null) return undefined;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onNavigate(activeIndex - 1);
      if (e.key === 'ArrowRight') onNavigate(activeIndex + 1);
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeIndex, onClose, onNavigate]);

  if (activeIndex === null) return null;

  const plate = plates[activeIndex];
  if (!plate) return null;

  return (
    <div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={plate.title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <button
        type="button"
        className="lightbox-close"
        aria-label="Fechar visualização"
        onClick={onClose}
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

      <figure className="lightbox-figure">
        <img src={plate.src} alt={plate.alt} />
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
