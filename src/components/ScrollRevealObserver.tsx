import React, { useEffect } from 'react';

const revealTargets = '.page-shell > *, .stagger-grid, .scroll-reveal';

export const ScrollRevealObserver: React.FC = () => {
  useEffect(() => {
    if (
      !('IntersectionObserver' in window) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            intersectionObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -32px 0px' },
    );
    const observedTargets = new WeakSet<Element>();

    const observe = (target: Element) => {
      if (observedTargets.has(target)) return;
      observedTargets.add(target);
      target.classList.add('reveal-ready');
      intersectionObserver.observe(target);
    };

    const observeTargets = (root: ParentNode) => {
      if (root instanceof Element && root.matches(revealTargets)) {
        observe(root);
      }

      root.querySelectorAll(revealTargets).forEach(observe);
    };

    observeTargets(document);

    const mutationObserver = new MutationObserver((records) => {
      records.forEach((record) => {
        record.addedNodes.forEach((node) => {
          if (node instanceof Element) {
            observeTargets(node);
          }
        });
      });
    });

    mutationObserver.observe(document.body, { childList: true, subtree: true });

    return () => {
      mutationObserver.disconnect();
      intersectionObserver.disconnect();
    };
  }, []);

  return null;
};
