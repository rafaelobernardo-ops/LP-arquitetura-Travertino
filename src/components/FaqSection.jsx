import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Reveal } from './Reveal';

export function FaqSection({ faqs }) {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section className="section-faq">
      <div className="container container-narrow">
        <Reveal>
          <div className="section-head">
            <span className="eyebrow-rule eyebrow-rule-gold">
              <span className="eyebrow-line" aria-hidden="true" />
              <span>PERGUNTAS FREQUENTES</span>
            </span>
            <h2 className="section-heading section-heading-light">
              Dúvidas comuns antes de <em>iniciar seu projeto.</em>
            </h2>
          </div>
        </Reveal>

        <Reveal delay={80}>
          <div className="faq-list">
            {faqs.map((faq, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div key={faq.question} className={`faq-item ${isOpen ? 'is-open' : ''}`}>
                  <button
                    type="button"
                    className="faq-trigger"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  >
                    <span>{faq.question}</span>
                    <Plus size={18} strokeWidth={1.6} className="faq-icon" aria-hidden="true" />
                  </button>
                  <div className="faq-panel">
                    <p>{faq.answer}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
