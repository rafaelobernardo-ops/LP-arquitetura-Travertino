import { ArrowRight } from 'lucide-react';
import { buildWhatsAppUrl } from '../data/residenceData';

export function ProcessSection({ steps }) {
  return (
    <section id="processo" className="section-process">
      <div className="container">
        <div className="section-head-split section-head-split-dark">
          <div>
            <span className="eyebrow-rule eyebrow-rule-gold" data-gsap="fade-up">
              <span className="eyebrow-line" aria-hidden="true" />
              <span>COMO DESENVOLVEMOS SEU PROJETO</span>
            </span>
            <h2 className="section-heading section-heading-light" data-gsap="split-heading">
              Do terreno vazio à entrega de uma <em>residência autoral.</em>
            </h2>
          </div>
          <p className="section-sub section-sub-light" data-gsap="fade-up">
            Um percurso claro em quatro etapas, da leitura solar do lote à entrega das chaves.
          </p>
        </div>

        <div className="process-grid" data-gsap="stagger-group">
          {steps.map((item) => (
            <article key={item.step} className="process-card" data-gsap="stagger-item">
              <div>
                <div className="process-step">{item.step}</div>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </div>
              <a
                href={buildWhatsAppUrl(item.waMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="card-cta"
              >
                <span>{item.ctaLabel}</span>
                <ArrowRight size={14} />
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
