import { Compass, Layers, Sparkles, Trees } from 'lucide-react';
import { Reveal } from './Reveal';

const PILLAR_VISUALS = [
  {
    icon: Sparkles,
    image: '/images/01-fachada-acesa.webp',
  },
  {
    icon: Layers,
    image: null,
  },
  {
    icon: Compass,
    image: null,
  },
  {
    icon: Trees,
    image: '/images/03-sala.webp',
  },
];

export function ArchitecturalPillars({ pillars }) {
  return (
    <section className="section-bento-dark">
      <div className="container">
        <Reveal>
          <div className="section-head-split section-head-split-dark">
            <div>
              <span className="eyebrow-rule eyebrow-rule-gold">
                <span className="eyebrow-line" aria-hidden="true" />
                <span>DIFERENCIAIS ARQUITETÔNICOS</span>
              </span>
              <h2 className="section-heading section-heading-light">
                Engenharia de precisão e estética <em>sem concessões.</em>
              </h2>
            </div>
            <p className="section-sub section-sub-light">
              Quatro fundamentos construtivos que transformam o traço autoral em uma residência
              atemporal, silenciosa e previsível em obra.
            </p>
          </div>
        </Reveal>

        <div className="bento-architectural-grid">
          {pillars.map((pillar, idx) => {
            const visual = PILLAR_VISUALS[idx] || PILLAR_VISUALS[0];
            const Icon = visual.icon;
            const isWide = pillar.variant === 'wide';

            return (
              <Reveal
                key={pillar.num}
                delay={idx * 85}
                className={`arch-bento-slot ${isWide ? 'arch-bento-wide' : ''}`}
              >
                <article className={`arch-bento-card ${visual.image ? 'has-photo' : ''}`}>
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
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
