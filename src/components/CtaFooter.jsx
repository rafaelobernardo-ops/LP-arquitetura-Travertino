import { ArrowUpRight } from 'lucide-react';
import { Reveal } from './Reveal';

export function CtaFooter({ brand, whatsappUrl }) {
  return (
    <>
      <section id="contato" className="section-cta">
        <div className="container">
          <Reveal>
            <div className="cta-box">
              <div className="cta-content">
                <span className="eyebrow eyebrow-light">
                  ATENDIMENTO EXCLUSIVO · VAGAS TRIMESTRAIS LIMITADAS
                </span>
                <h2 className="cta-heading">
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
                  <a href="#tour" className="btn-outline-light">
                    Rever Tour do Início
                  </a>
                </div>
              </div>
            </div>
          </Reveal>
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
              <li><a href="#tour">Tour Interativo</a></li>
              <li><a href="#conceito">Ficha Técnica</a></li>
              <li><a href="#ambientes">Pranchas dos Ambientes</a></li>
              <li><a href="#processo">Nosso Processo</a></li>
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
