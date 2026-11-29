import { Reveal } from './Reveal';

export function TestimonialsSection({ testimonials }) {
  return (
    <section className="section-testimonials">
      <div className="container">
        <Reveal>
          <div className="section-head-split section-head-split-dark">
            <div>
              <span className="eyebrow-rule eyebrow-rule-gold">
                <span className="eyebrow-line" aria-hidden="true" />
                <span>QUEM VIVE A ARQUITETURA</span>
              </span>
              <h2 className="section-heading section-heading-light">
                Relatos de quem transformou <em>um terreno em legado.</em>
              </h2>
            </div>
            <p className="section-sub section-sub-light">
              Experiências reais de proprietários acompanhados do estudo inicial ao acabamento final.
            </p>
          </div>
        </Reveal>

        <div className="testimonials-grid">
          {testimonials.map((item, idx) => (
            <Reveal key={item.author} delay={idx * 85}>
              <blockquote className="quote-card">
                <p>“{item.quote}”</p>
                <footer>
                  <strong>{item.author}</strong>
                  <span>{item.role}</span>
                </footer>
              </blockquote>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
