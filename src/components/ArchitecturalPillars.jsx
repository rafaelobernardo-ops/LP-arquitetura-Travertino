import { Compass, Layers, Sparkles, Trees } from 'lucide-react';

const PILLAR_VISUALS = [
  { icon: Sparkles, image: '/images/01-fachada-acesa.webp' },
  { icon: Layers, image: null },
  { icon: Compass, image: null },
  { icon: Trees, image: '/images/03-sala.webp' },
];

export function ArchitecturalPillars({ pillars }) {
  return (
    <section className="section-bento-dark">
      <div className="container">
        <div className="section-head-split section-head-split-dark">
          <div>
            <span className="eyebrow-rule eyebrow-rule-gold" data-gsap="fade-up">
              <span className="eyebrow-line" aria-hidden="true" />
              <span>DIFERENCIAIS ARQUITETÔNICOS</span>
            </span>
            <h2 className="section-heading section-heading-light" data-gsap="split-heading">
              Engenharia de precisão e estética <em>sem concessões.</em>
            </h2>
          </div>
          <p className="section-sub section-sub-light" data-gsap="fade-up">
            Quatro fundamentos construtivos que transformam o traço autoral em uma residência
            atemporal, silenciosa e previsível em obra.
          </p>
        </div>

        <div className="bento-architectural-grid" data-gsap="stagger-group">
          {pillars.map((pillar, idx) => {
            const visual = PILLAR_VISUALS[idx] || PILLAR_VISUALS[0];
            const Icon = visual.icon;
            const isWide = pillar.variant === 'wide';

            return (
              <article
                key={pillar.num}
                data-gsap="stagger-item"
                className={`arch-bento-card ${isWide ? 'arch-bento-wide' : ''} ${visual.image ? 'has-photo' : ''}`}
              >
                {visual.image && (
                  <div
                    className="arch-bento-bg"
                    style={{ backgroundImage: `url(${visual.image})` }}
                    aria-hidden="true"
                  />
                )}
                <div className="arch-bento-glow" aria-hidden="true" />

                <div className="arch-bento-top">
                  <span className="arch-bento-icon">
                    <Icon size={17} strokeWidth={1.6} />
                  </span>
                  <span className="arch-bento-num">{pillar.num}</span>
                </div>

                <div className="arch-bento-content">
                  <h3>{pillar.title}</h3>
                  <p>{pillar.desc}</p>
                  <span className="arch-bento-meta">{pillar.meta}</span>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
