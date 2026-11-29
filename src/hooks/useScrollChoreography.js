import { useEffect } from 'react';
import { gsap, ScrollTrigger, SplitText } from '../engine/gsapSetup';

/**
 * GSAP ScrollTrigger + SplitText choreography hook.
 * Strictly animates compositor-only properties (transform + autoAlpha),
 * batches stagger reveals per section, and respects prefers-reduced-motion
 * via gsap.matchMedia() (per gsap-core, gsap-performance, gsap-plugins, apple-design).
 */
export function useScrollChoreography(rootRef) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    const mm = gsap.matchMedia();

    mm.add(
      {
        normalMotion: '(prefers-reduced-motion: no-preference)',
        reduceMotion: '(prefers-reduced-motion: reduce)',
      },
      (context) => {
        const { reduceMotion } = context.conditions;

        // 1) Masked line reveals on major monograph/section headings via SplitText
        const splitHeadings = root.querySelectorAll('[data-gsap="split-heading"]');
        splitHeadings.forEach((heading) => {
          if (reduceMotion) {
            gsap.from(heading, {
              autoAlpha: 0,
              duration: 0.35,
              ease: 'power1.out',
              scrollTrigger: {
                trigger: heading,
                start: 'top 88%',
                once: true,
              },
            });
            return;
          }

          SplitText.create(heading, {
            type: 'lines',
            mask: 'lines',
            autoSplit: true,
            aria: 'auto',
            onSplit(self) {
              return gsap.from(self.lines, {
                yPercent: 108,
                autoAlpha: 0,
                duration: 0.85,
                stagger: 0.08,
                ease: 'power3.out',
                clearProps: 'transform',
                scrollTrigger: {
                  trigger: heading,
                  start: 'top 86%',
                  once: true,
                },
              });
            },
          });
        });

        // 2) Single-element reveals (headers, paragraphs, CTA boxes, spec panels)
        const fadeBlocks = root.querySelectorAll('[data-gsap="fade-up"]');
        fadeBlocks.forEach((el) => {
          gsap.from(el, {
            autoAlpha: 0,
            y: reduceMotion ? 0 : 28,
            duration: reduceMotion ? 0.3 : 0.8,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              once: true,
            },
          });
        });

        // 3) Batched stagger grids (Bento pillars, Gallery plates, Process steps, Testimonials)
        const staggerGroups = root.querySelectorAll('[data-gsap="stagger-group"]');
        staggerGroups.forEach((group) => {
          const items = group.querySelectorAll('[data-gsap="stagger-item"]');
          if (!items.length) return;

          gsap.from(items, {
            autoAlpha: 0,
            y: reduceMotion ? 0 : 32,
            scale: reduceMotion ? 1 : 0.985,
            duration: reduceMotion ? 0.3 : 0.78,
            stagger: reduceMotion ? 0.03 : 0.085,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: group,
              start: 'top 84%',
              once: true,
            },
          });
        });

        // 4) Precision metric counter roll-up on Ficha Técnica hero figures
        const metricEls = root.querySelectorAll('[data-gsap-count]');
        metricEls.forEach((el) => {
          const targetNum = Number(el.dataset.gsapCount || 0);
          const useDotThousands = el.dataset.gsapFormat === 'thousands';

          if (reduceMotion || !targetNum) {
            el.textContent = useDotThousands
              ? targetNum.toLocaleString('pt-BR')
              : String(targetNum);
            return;
          }

          const counter = { value: 0 };
          gsap.to(counter, {
            value: targetNum,
            duration: 1.25,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 90%',
              once: true,
            },
            onUpdate() {
              const rounded = Math.round(counter.value);
              el.textContent = useDotThousands
                ? rounded.toLocaleString('pt-BR')
                : String(rounded);
            },
          });
        });
      },
      rootRef,
    );

    const onFontsReady = () => ScrollTrigger.refresh();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(onFontsReady);
    }

    return () => {
      mm.revert();
    };
  }, [rootRef]);
}
