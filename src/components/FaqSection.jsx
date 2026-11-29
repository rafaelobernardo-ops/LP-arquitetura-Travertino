import { useState } from 'react';
import { Plus } from 'lucide-react';

export function FaqSection({ faqs }) {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section className="section-faq">
      <div className="container container-narrow">
        <div className="section-head">
          <span className="eyebrow-rule eyebrow-rule-gold" data-gsap="fade-up">
            <span className="eyebrow-line" aria-hidden="true" />
            <span>PERGUNTAS FREQUENTES</span>
          </span>
          <h2 className="section-heading section-heading-light" data-gsap="split-heading">
            Dúvidas comuns antes de <em>iniciar seu projeto.</em>
          </h2>
        </div>

        <div className="faq-list" data-gsap="fade-up">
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
      </div>
    </section>
  );
}
