import { useState } from 'react';
import { Compass, Layers, Ruler, Sparkles } from 'lucide-react';
import { Reveal } from './Reveal';

const HERO_METRICS = [
  { value: '680', unit: 'm²', label: 'Área Construída' },
  { value: '1.150', unit: 'm²', label: 'Terreno em Aclive' },
  { value: '2700', unit: 'K', label: 'Luz Linear Integrada' },
];

export function ConceptSpecs({ concept, referenceCode }) {
  const [selectedMaterialIdx, setSelectedMaterialIdx] = useState(0);
  const activeMaterial = concept.materials[selectedMaterialIdx];

  return (
    <section id="conceito" className="section-editorial">
      <div className="container">
        {/* Asymmetric Magazine Monograph Header */}
        <Reveal>
          <div className="monograph-header">
            <div className="monograph-title-block">
              <span className="eyebrow-rule eyebrow-rule-gold">
                <span className="eyebrow-line" aria-hidden="true" />
                <span>{concept.eyebrow}</span>
              </span>
              <h2 className="monograph-heading">
                {concept.headingLead}
                <br />
                <em>{concept.headingAccent}</em>
              </h2>
            </div>

            <div className="monograph-intro-block">
              <p className="lead-copy">{concept.leadCopy}</p>
              <p className="body-copy">{concept.bodyCopy}</p>
            </div>
          </div>
        </Reveal>

        {/* Architectural Dossier Split: Dark Obsidian Spec Monument + Tactile Material Palette */}
        <div className="dossier-grid">
          <Reveal delay={80}>
            {/* Left: Dark Architectural Technical Sheet */}
            <aside className="spec-monument" aria-label="Ficha técnica da residência">
              <div className="spec-monument-top">
                <span className="spec-badge">
                  <Compass size={13} strokeWidth={1.6} />
                  <span>FICHA TÉCNICA</span>
                </span>
                <span className="spec-ref">{referenceCode}</span>
              </div>

              <div className="spec-hero-metrics">
                {HERO_METRICS.map((item) => (
                  <div key={item.label} className="spec-metric-box">
                    <div className="spec-metric-val">
                      {item.value}
                      <span>{item.unit}</span>
                    </div>
                    <small>{item.label}</small>
                  </div>
                ))}
              </div>

              <dl className="spec-monument-list">
                {concept.specs.map((spec) => (
                  <div key={spec.label} className="spec-monument-row">
                    <dt>{spec.label}</dt>
                    <dd>{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </aside>
          </Reveal>

          <Reveal delay={160}>
            {/* Right: Tactile Curated Material & Color Board */}
            <div className="material-board">
              <div className="board-header">
                <div>
                  <span className="eyebrow-mini">
                    <Layers size={13} strokeWidth={1.6} />
                    <span>PALETA MATERIAL &amp; CROMÁTICA</span>
                  </span>
                  <h3 className="board-title">
                    Quatro elementos naturais em <em>harmonia absoluta.</em>
                  </h3>
                </div>
                <span className="board-hint">Selecione uma amostra</span>
              </div>

              <div className="material-cards-grid" role="tablist" aria-label="Amostras de cores e materiais">
                {concept.materials.map((mat, idx) => {
                  const isActive = idx === selectedMaterialIdx;
                  return (
                    <button
                      key={mat.name}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      className={`material-sample-card ${isActive ? 'is-active' : ''}`}
                      onClick={() => setSelectedMaterialIdx(idx)}
                    >
                      <div
                        className={`sample-texture sample-texture-${idx}`}
                        style={{ '--swatch-color': mat.swatch }}
                      >
                        <span className="sample-hex">{mat.swatch}</span>
                      </div>
                      <div className="sample-body">
                        <strong>{mat.name}</strong>
                        <span>{mat.role}</span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Active Material Architectural Readout */}
              <div className="material-inspector" role="tabpanel">
                <div className="inspector-swatch-dot" style={{ backgroundColor: activeMaterial.swatch }} />
                <div className="inspector-info">
                  <div className="inspector-top">
                    <strong>{activeMaterial.name}</strong>
                    <span className="inspector-code">{activeMaterial.swatch}</span>
                  </div>
                  <p>
                    <span>Aplicação: {activeMaterial.role}</span>
                    <span className="inspector-sep" aria-hidden="true">·</span>
                    <span>{activeMaterial.detail}</span>
                  </p>
                </div>
                <div className="inspector-icon" aria-hidden="true">
                  {selectedMaterialIdx === 3 ? <Sparkles size={16} /> : <Ruler size={16} />}
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
