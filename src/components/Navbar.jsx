import { ArrowUpRight } from 'lucide-react';
import { smoothScrollToTarget } from '../engine/gsapSetup';

export function Navbar({ brand, isScrolled, isHidden, isLightMode, whatsappUrl }) {
  const headerClass = [
    'site-header',
    isScrolled ? 'is-scrolled' : '',
    isHidden ? 'is-hidden' : '',
    isLightMode ? 'is-light-mode' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const handleNavClick = (e, target) => {
    e.preventDefault();
    smoothScrollToTarget(target, 0);
  };

  return (
    <header className={headerClass}>
      <div className="header-inner">
        <a
          href="#tour"
          className="brand"
          aria-label={`${brand.fullName} — Início`}
          onClick={(e) => handleNavClick(e, 0)}
        >
          <span className="brand-mark" aria-hidden="true" />
          <span className="brand-text">
            <strong>{brand.name}</strong>
            <small>ARQUITETURA</small>
          </span>
        </a>

        <nav className="main-nav" aria-label="Navegação principal">
          <a href="#conceito" onClick={(e) => handleNavClick(e, '#conceito')}>
            O Projeto
          </a>
          <a href="#ambientes" onClick={(e) => handleNavClick(e, '#ambientes')}>
            Ambientes
          </a>
          <a href="#processo" onClick={(e) => handleNavClick(e, '#processo')}>
            Processo
          </a>
        </nav>

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-nav-cta"
        >
          <span>Agendar Projeto</span>
          <ArrowUpRight size={15} strokeWidth={1.7} />
        </a>
      </div>
    </header>
  );
}
