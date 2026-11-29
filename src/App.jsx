import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BRAND_DATA,
  CONCEPT_DATA,
  FAQ_DATA,
  GALLERY_PLATES,
  PILLARS_DATA,
  PROCESS_STEPS,
  TESTIMONIALS_DATA,
  TOUR_CHAPTERS,
  buildWhatsAppUrl,
} from './data/residenceData';
import { useScrollChoreography } from './hooks/useScrollChoreography';
import { Navbar } from './components/Navbar';
import { CinematicTour } from './components/CinematicTour';
import { ConceptSpecs } from './components/ConceptSpecs';
import { ArchitecturalPillars } from './components/ArchitecturalPillars';
import { GalleryPlates } from './components/GalleryPlates';
import { ProcessSection } from './components/ProcessSection';
import { TestimonialsSection } from './components/TestimonialsSection';
import { FaqSection } from './components/FaqSection';
import { CtaFooter } from './components/CtaFooter';
import { LightboxModal } from './components/LightboxModal';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';

const MAIN_WHATSAPP_URL = buildWhatsAppUrl(
  'Olá, vi o portfólio interativo da Residência Travertino e gostaria de conversar sobre um projeto residencial autoral.',
);

export default function App() {
  const appRef = useRef(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isHeaderHidden, setIsHeaderHidden] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState(null);

  // GSAP ScrollTrigger + SplitText + matchMedia choreography across all portfolio sections
  useScrollChoreography(appRef);

  useEffect(() => {
    let lastScrollY = window.scrollY;

    const onScroll = () => {
      const currentY = window.scrollY;
      setIsScrolled(currentY > 36);

      if (currentY <= 48) {
        setIsHeaderHidden(false);
      } else if (currentY > lastScrollY + 4) {
        setIsHeaderHidden(true);
      } else if (currentY < lastScrollY - 8) {
        setIsHeaderHidden(false);
      }

      lastScrollY = currentY;
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handlePastTourChange = useCallback(() => {}, []);

  const handleNavigateLightbox = useCallback((nextIndex) => {
    setLightboxIdx((nextIndex + GALLERY_PLATES.length) % GALLERY_PLATES.length);
  }, []);

  return (
    <div ref={appRef} className={isHeaderHidden ? 'header-is-hidden' : ''}>
      <div className="film-grain" aria-hidden="true" />

      <Navbar
        brand={BRAND_DATA}
        isScrolled={isScrolled}
        isHidden={isHeaderHidden}
        isLightMode={false}
        whatsappUrl={MAIN_WHATSAPP_URL}
      />

      <main>
        <CinematicTour
          chapters={TOUR_CHAPTERS}
          onPastTourChange={handlePastTourChange}
        />

        <ConceptSpecs
          concept={CONCEPT_DATA}
          referenceCode={BRAND_DATA.referenceCode}
        />

        <ArchitecturalPillars pillars={PILLARS_DATA} />

        <GalleryPlates
          plates={GALLERY_PLATES}
          onSelectPlate={setLightboxIdx}
        />

        <ProcessSection steps={PROCESS_STEPS} />

        <TestimonialsSection testimonials={TESTIMONIALS_DATA} />

        <FaqSection faqs={FAQ_DATA} />

        <CtaFooter brand={BRAND_DATA} whatsappUrl={MAIN_WHATSAPP_URL} />
      </main>

      <FloatingWhatsApp href={MAIN_WHATSAPP_URL} />

      <LightboxModal
        plates={GALLERY_PLATES}
        activeIndex={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onNavigate={handleNavigateLightbox}
      />
    </div>
  );
}
