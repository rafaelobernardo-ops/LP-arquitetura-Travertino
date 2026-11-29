import { useLayoutEffect, useRef, useState } from 'react';
import { Compass, Layers, Ruler, Sparkles } from 'lucide-react';
import { Flip, gsap } from '../engine/gsapSetup';

const HERO_METRICS = [
  { count: 680, format: 'plain', unit: 'm²', label: 'Área Construída' },
  { count: 1150, format: 'thousands', unit: 'm²', label: 'Terreno em Aclive' },
  { count: 2700, format: 'plain', unit: 'K', label: 'Luz Linear Integrada' },
];

export function ConceptSpecs({ concept, referenceCode }) {
  const [selectedMaterialIdx, setSelectedMaterialIdx] = useState(0);
  const gridRef = useRef(null);
  const flipStateRef = useRef(null);
  const inspectorRef = useRef(null);

  const activeMaterial = concept.materials[selectedMaterialIdx];

  // Capture GSAP Flip state right before React updates the active material card
  const handleSelectMaterial = (idx) => {
    if (idx === selectedMaterialIdx) return;
    if (gridRef.current) {
      flipStateRef.current = Flip.getState(
        gridRef.current.querySelectorAll('[data-flip-id="material-active-ring"]'),
      );
    }
    setSelectedMaterialIdx(idx);
  };

  // Run silky GSAP Flip transition across material cards + subtle inspector transition
  useLayoutEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (flipStateRef.current) {
      Flip.from(flipStateRef.current, {
        duration: prefersReduced ? 0.15 : 0.44,
        ease: 'power3.out',
        absolute: true,
        scale: true,
      });
      flipStateRef.current = null;
    }

    if (inspectorRef.current) {
      gsap.fromTo(
        inspectorRef.current,
        { autoAlpha: 0.72, y: prefersReduced ? 0 : 6 },
        { autoAlpha: 1, y: 0, duration: prefersReduced ? 0.15 : 0.36, ease: 'power3.out' },
      );
    }
  }, [selectedMaterialIdx]);

  return (
    <section id="conceito" className="section-editorial">
      <div className="container">
        {/* Asymmetric Magazine Monograph Header */}
        <div className="monograph-header">
          <div className="monograph-title-block">
            <span className="eyebrow-rule eyebrow-rule-gold" data-gsap="fade-up">
              <span className="eyebrow-line" aria-hidden="true" />
              <span>{concept.eyebrow}</span>
            </span>
            <h2 className="monograph-heading" data-gsap="split-heading">
              {concept.headingLead}
              <br />
              <em>{concept.headingAccent}</em>
            </h2>
          </div>

          <div className="monograph-intro-block" data-gsap="fade-up">
            <p className="lead-copy">{concept.leadCopy}</p>
            <p className="body-copy">{concept.bodyCopy}</p>
          </div>
        </div>

        {/* Architectural Dossier Split: Dark Obsidian Spec Monument + Tactile Material Palette */}
        <div className="dossier-grid" data-gsap="stagger-group">
          <aside
            className="spec-monument"
            aria-label="Ficha técnica da residência"
            data-gsap="stagger-item"
          >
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
                    <span
                      className="spec-metric-number"
                      data-gsap-count={item.count}
                      data-gsap-format={item.format}
                    >
                      {item.format === 'thousands'
                        ? item.count.toLocaleString('pt-BR')
                        : item.count}
                    </span>
                    <span className="spec-metric-unit">{item.unit}</span>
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

          {/* Right: Tactile Curated Material & Color Board with GSAP Flip selection */}
          <div className="material-board" data-gsap="stagger-item">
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

            <div
              ref={gridRef}
              className="material-cards-grid"
              role="tablist"
              aria-label="Amostras de cores e materiais"
            >
              {concept.materials.map((mat, idx) => {
                const isActive = idx === selectedMaterialIdx;
                return (
                  <button
                    key={mat.name}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`material-sample-card ${isActive ? 'is-active' : ''}`}
                    onClick={() => handleSelectMaterial(idx)}
                  >
                    {isActive && (
                      <span
                        className="material-flip-ring"
                        data-flip-id="material-active-ring"
                        aria-hidden="true"
                      />
                    )}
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

            <div ref={inspectorRef} className="material-inspector" role="tabpanel">
              <div
                className="inspector-swatch-dot"
                style={{ backgroundColor: activeMaterial.swatch }}
              />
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
        </div>
      </div>
    </section>
  );
}
