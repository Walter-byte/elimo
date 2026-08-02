/**
 * Reveal + stage choreography.
 *
 * Three responsibilities, no more:
 *  1. reveal elements once, on entry
 *  2. draw the constellation once
 *  3. move the single planet between named stages, and resolve it on the
 *     final full stop
 *
 * No scroll hijacking, no parallax, no rAF loops.
 */

type Stage = 'arrival' | 'object-data' | 'constellation' | 'gravity' | 'signal';

const root = document.documentElement;

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function revealAll(): void {
  document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
    el.classList.add('is-revealed');
  });
  document.querySelectorAll<HTMLElement>('[data-constellation]').forEach((el) => {
    el.classList.add('is-drawn');
  });
  root.setAttribute('data-planet-resolved', '');
}

/* No observer support: show everything, immediately. */
if (!('IntersectionObserver' in window)) {
  revealAll();
} else {
  /* 1 — Reveals ---------------------------------------------------------- */
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-revealed');
        revealObserver.unobserve(entry.target);
      });
    },
    { rootMargin: '0px 0px -12% 0px', threshold: 0.15 }
  );

  document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
    revealObserver.observe(el);
  });

  /* 2 — Constellation, drawn a single time ------------------------------- */
  const drawObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-drawn');
        drawObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.25 }
  );

  document.querySelectorAll<HTMLElement>('[data-constellation]').forEach((el) => {
    drawObserver.observe(el);
  });

  /* 3 — Planet stages ---------------------------------------------------- */
  const scenes = Array.from(document.querySelectorAll<HTMLElement>('[data-scene]'));

  const stageObserver = new IntersectionObserver(
    (entries) => {
      /* The scene occupying most of the viewport owns the planet. */
      let best: IntersectionObserverEntry | null = null;
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        if (!best || entry.intersectionRatio > best.intersectionRatio) best = entry;
      });
      if (!best) return;
      const stage = (best as IntersectionObserverEntry).target.getAttribute('data-scene');
      if (stage) root.setAttribute('data-planet-stage', stage as Stage);
    },
    { threshold: [0.25, 0.5, 0.75] }
  );

  scenes.forEach((scene) => stageObserver.observe(scene));

  /* The planet resolves with the last punctuation mark. */
  const stop = document.querySelector<HTMLElement>('[data-final-stop]');
  if (stop) {
    const stopObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          root.setAttribute('data-planet-resolved', '');
          stopObserver.unobserve(entry.target);
        });
      },
      { threshold: 1 }
    );
    stopObserver.observe(stop);
  } else if (reduceMotion) {
    root.setAttribute('data-planet-resolved', '');
  }
}
