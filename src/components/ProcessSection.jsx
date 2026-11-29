import { ArrowRight } from 'lucide-react';
import { buildWhatsAppUrl } from '../data/residenceData';
import { Reveal } from './Reveal';

export function ProcessSection({ steps }) {
  return (
    <section id="processo" className="section-process">
      <div className="container">
        <Reveal>
          <div className="section-head-split section-head-split-dark">
            <div>
              <span className="eyebrow-rule eyebrow-rule-gold">
                <span className="eyebrow-line" aria-hidden="true" />
                <span>COMO DESENVOLVEMOS SEU PROJETO</span>
              </span>
              <h2 className="section-heading section-heading-light">
                Do terreno vazio à entrega de uma <em>residência autoral.</em>
              </h2>
            </div>
            <p className="section-sub section-sub-light">
              Um percurso claro em quatro etapas, da leitura solar do lote à entrega das chaves.
            </p>
          </div>
        </Reveal>

        <div className="process-grid">
          {steps.map((item, idx) => (
            <Reveal key={item.step} delay={idx * 80}>
              <article className="process-card">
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
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
