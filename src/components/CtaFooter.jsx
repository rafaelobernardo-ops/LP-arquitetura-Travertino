import { ArrowUpRight } from 'lucide-react';
import { smoothScrollToTarget } from '../engine/gsapSetup';

export function CtaFooter({ brand, whatsappUrl }) {
  const handleSmoothNav = (e, target) => {
    e.preventDefault();
    smoothScrollToTarget(target, 0);
  };

  return (
    <>
      <section id="contato" className="section-cta">
        <div className="container">
          <div className="cta-box" data-gsap="fade-up">
            <div className="cta-content">
              <span className="eyebrow eyebrow-light">
                ATENDIMENTO EXCLUSIVO · VAGAS TRIMESTRAIS LIMITADAS
              </span>
              <h2 className="cta-heading" data-gsap="split-heading">
                Vamos desenhar a sua <em>próxima residência?</em>
              </h2>
              <p className="cta-desc">
                Converse diretamente com o arquiteto titular sobre o seu terreno, programa de
                necessidades e previsibilidade de investimento.
              </p>
              <div className="cta-buttons">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary-gold"
                >
                  <span>Agendar Conversa no WhatsApp</span>
                  <ArrowUpRight size={16} strokeWidth={1.8} />
                </a>
                <a
                  href="#tour"
                  className="btn-outline-light"
                  onClick={(e) => handleSmoothNav(e, 0)}
                >
                  Rever Tour do Início
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="site-footer">
        <div className="container footer-grid">
          <div className="footer-brand">
            <span className="brand-text">
              <strong>{brand.fullName}</strong>
              <small>{brand.subtitle}</small>
            </span>
            <p>
              Projetos residenciais autorais com foco em materialidade natural, iluminação cênica e
              execução rigorosa.
            </p>
          </div>

          <div className="footer-col">
            <h4>Navegação</h4>
            <ul>
              <li>
                <a href="#tour" onClick={(e) => handleSmoothNav(e, 0)}>
                  Tour Interativo
                </a>
              </li>
              <li>
                <a href="#conceito" onClick={(e) => handleSmoothNav(e, '#conceito')}>
                  Ficha Técnica
                </a>
              </li>
              <li>
                <a href="#ambientes" onClick={(e) => handleSmoothNav(e, '#ambientes')}>
                  Pranchas dos Ambientes
                </a>
              </li>
              <li>
                <a href="#processo" onClick={(e) => handleSmoothNav(e, '#processo')}>
                  Nosso Processo
                </a>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Atendimento</h4>
            <ul>
              <li>{brand.hours}</li>
              <li>Atendimento Presencial &amp; Online</li>
              <li>{brand.email}</li>
              <li>{brand.phoneDisplay}</li>
            </ul>
          </div>
        </div>
        <div className="container footer-bottom">
          <span>© 2026 {brand.fullName} · Portfólio {brand.residenceName}.</span>
          <span>CAU/BR · Arquitetura &amp; Urbanismo</span>
        </div>
      </footer>
    </>
  );
}
