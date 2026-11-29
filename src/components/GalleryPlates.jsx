import { Expand } from 'lucide-react';

export function GalleryPlates({ plates, onSelectPlate }) {
  return (
    <section id="ambientes" className="section-gallery">
      <div className="container">
        <div className="section-head-split section-head-split-dark">
          <div>
            <span className="eyebrow-rule eyebrow-rule-gold" data-gsap="fade-up">
              <span className="eyebrow-line" aria-hidden="true" />
              <span>PRANCHAS DO PORTFÓLIO</span>
            </span>
            <h2 className="section-heading section-heading-light" data-gsap="split-heading">
              Cada ambiente em <em>alta definição.</em>
            </h2>
          </div>
          <p className="section-sub section-sub-light" data-gsap="fade-up">
            Clique em qualquer espaço da residência para ampliar a prancha arquitetônica em tela cheia.
          </p>
        </div>

        <div className="gallery-grid" data-gsap="stagger-group">
          {plates.map((plate, index) => (
            <button
              key={plate.id}
              type="button"
              data-gsap="stagger-item"
              className={`plate-card ${plate.featured ? 'plate-featured' : ''}`}
              onClick={() => onSelectPlate(index)}
            >
              <div className="plate-media">
                <img src={plate.src} alt={plate.alt} loading="lazy" />
                <span className="plate-zoom">
                  <Expand size={12} />
                  <span>Ampliar Prancha</span>
                </span>
              </div>
              <div className="plate-info">
                <div className="plate-top">
                  <span>{plate.num}</span>
                  <span>{plate.category}</span>
                </div>
                <h3>{plate.title}</h3>
                <p>{plate.desc}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
