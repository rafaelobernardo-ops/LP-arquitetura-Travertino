import { Expand } from 'lucide-react';
import { Reveal } from './Reveal';

export function GalleryPlates({ plates, onSelectPlate }) {
  return (
    <section id="ambientes" className="section-gallery">
      <div className="container">
        <Reveal>
          <div className="section-head-split section-head-split-dark">
            <div>
              <span className="eyebrow-rule eyebrow-rule-gold">
                <span className="eyebrow-line" aria-hidden="true" />
                <span>PRANCHAS DO PORTFÓLIO</span>
              </span>
              <h2 className="section-heading section-heading-light">
                Cada ambiente em <em>alta definição.</em>
              </h2>
            </div>
            <p className="section-sub section-sub-light">
              Clique em qualquer espaço da residência para ampliar a prancha arquitetônica em tela cheia.
            </p>
          </div>
        </Reveal>

        <div className="gallery-grid">
          {plates.map((plate, index) => (
            <Reveal
              key={plate.id}
              delay={index * 75}
              className={`plate-slot ${plate.featured ? 'plate-featured' : ''}`}
            >
              <button
                type="button"
                className="plate-card"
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
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
