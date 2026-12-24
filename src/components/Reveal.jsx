import { useEffect } from 'react';

export default function Reveal() {
  useEffect(() => {
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const elements = Array.from(document.querySelectorAll('[data-reveal]'));
    if (reduceMotion) {
      elements.forEach((element) => element.classList.add('is-revealed'));
      return undefined;
    }
    elements.forEach((element) => {
      if (element.dataset.revealDelay) element.style.transitionDelay = `${element.dataset.revealDelay}ms`;
    });
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);
  return null;
}
