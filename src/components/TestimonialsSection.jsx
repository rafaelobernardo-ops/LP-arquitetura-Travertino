export function TestimonialsSection({ testimonials }) {
  return (
    <section className="section-testimonials">
      <div className="container">
        <div className="section-head-split section-head-split-dark">
          <div>
            <span className="eyebrow-rule eyebrow-rule-gold" data-gsap="fade-up">
              <span className="eyebrow-line" aria-hidden="true" />
              <span>QUEM VIVE A ARQUITETURA</span>
            </span>
            <h2 className="section-heading section-heading-light" data-gsap="split-heading">
              Relatos de quem transformou <em>um terreno em legado.</em>
            </h2>
          </div>
          <p className="section-sub section-sub-light" data-gsap="fade-up">
            Experiências reais de proprietários acompanhados do estudo inicial ao acabamento final.
          </p>
        </div>

        <div className="testimonials-grid" data-gsap="stagger-group">
          {testimonials.map((item) => (
            <blockquote key={item.author} className="quote-card" data-gsap="stagger-item">
              <p>“{item.quote}”</p>
              <footer>
                <strong>{item.author}</strong>
                <span>{item.role}</span>
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}
