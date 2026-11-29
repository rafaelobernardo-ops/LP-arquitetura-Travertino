import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { SplitText } from 'gsap/SplitText';
import { Flip } from 'gsap/Flip';

// Register all GSAP plugins once at module level (per gsap-plugins guidelines)
gsap.registerPlugin(ScrollTrigger, ScrollToPlugin, SplitText, Flip);

gsap.defaults({
  ease: 'power3.out',
  duration: 0.78,
});

// Debounced ScrollTrigger refresh helper for layout changes (per gsap-performance)
let refreshTimer = null;
export function scheduleScrollRefresh(delay = 140) {
  if (refreshTimer) window.clearTimeout(refreshTimer);
  refreshTimer = window.setTimeout(() => {
    ScrollTrigger.refresh();
  }, delay);
}

// Interruptible Apple-smooth scroll navigation using GSAP ScrollToPlugin
export function smoothScrollToTarget(target, offsetY = 0) {
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  gsap.killTweensOf(window);

  if (prefersReduced) {
    if (typeof target === 'number') {
      window.scrollTo(0, target);
    } else {
      const el = typeof target === 'string' ? document.querySelector(target) : target;
      if (el) el.scrollIntoView({ behavior: 'auto' });
    }
    return;
  }

  gsap.to(window, {
    duration: 1.05,
    scrollTo: typeof target === 'number' ? { y: target } : { y: target, offsetY },
    ease: 'power3.inOut',
    autoKill: true, // Interruptible immediately on user wheel/touch (apple-design §3)
    overwrite: 'auto',
  });
}

export { gsap, ScrollTrigger, ScrollToPlugin, SplitText, Flip };
