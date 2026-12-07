/** Samples the tree and code surfaces while both cross the carousel viewport. */
export function observeFolderingTransition(target: number): void {
  const carousel = document.querySelector(
    '[aria-label="OnePassword generated file hierarchy"]',
  );
  const viewport = carousel?.querySelector<HTMLElement>('.SlideWindow__viewport');
  const button = carousel?.querySelector(`button[value="${target}"]`);
  const [tree, code] = viewport?.querySelectorAll('.SlideWindow__slide') ?? [];
  const windowSurface = viewport?.parentElement;

  if (!viewport || !tree || !code || !windowSurface || !button) {
    throw new Error('The foldering carousel must have a tree and code slide');
  }

  let startedAt = 0;
  let hasSeenBothSlides = false;
  let hasGap = false;

  delete viewport.dataset['slideTransition'];

  const sample = (now: number): void => {
    const port = viewport.getBoundingClientRect();
    const treeBounds = tree.getBoundingClientRect();
    const codeBounds = code.getBoundingClientRect();
    const visibleHeight = (slide: DOMRect): number => (
      Math.min(slide.bottom, port.bottom) - Math.max(slide.top, port.top)
    );
    const areBothInView = visibleHeight(treeBounds) > 1
      && visibleHeight(codeBounds) > 1;

    if (areBothInView) {
      hasSeenBothSlides = true;

      const upper = treeBounds.top < codeBounds.top ? treeBounds : codeBounds;
      const lower = upper === treeBounds ? codeBounds : treeBounds;
      const hasTreeBacking = [tree, viewport, windowSurface].some((element) => (
        getComputedStyle(element).backgroundColor.startsWith('rgb(')
      ));

      hasGap ||= !hasTreeBacking
        || upper.top > port.top + 1
        || lower.top > upper.bottom + 1
        || lower.bottom < port.bottom - 1;
    }
    else {
      const coveringHeight = Math.max(
        visibleHeight(treeBounds),
        visibleHeight(codeBounds),
      );

      hasGap ||= coveringHeight < port.height - 1;
    }

    const selectedBounds = target === 0 ? treeBounds : codeBounds;
    const hasSettled = hasSeenBothSlides && Math.abs(selectedBounds.top - port.top) < 1;

    if (hasSettled) {
      viewport.dataset['slideTransition'] = hasGap ? 'gap' : 'continuous';

      return;
    }

    if (now - startedAt > 2500) {
      viewport.dataset['slideTransition'] = 'incomplete';

      return;
    }

    requestAnimationFrame(sample);
  };

  button.addEventListener('click', () => {
    startedAt = performance.now();
    requestAnimationFrame(sample);
  }, { once: true });
}
