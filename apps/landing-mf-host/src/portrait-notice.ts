const phoneLandscape = [
  '(orientation: landscape)',
  '(hover: none)',
  '(pointer: coarse)',
  '(max-height: 500px)',
  '(max-width: 1000px)',
].join(' and ');

/**
 * Keeps the orientation notice accessible and restores the reader’s position.
 */
export function bindPortraitNotice(notice: Element): void {
  // Modal overlays hide body siblings. CSS already hides this notice in portrait.
  const modalObserver = new MutationObserver(() => {
    if (notice.hasAttribute('aria-hidden')) {
      notice.removeAttribute('aria-hidden');
    }
  });

  modalObserver.observe(notice, { attributeFilter: ['aria-hidden'] });

  const orientation = window.matchMedia(phoneLandscape);
  const viewport = document.querySelector<HTMLMetaElement>('meta[name="viewport"]');
  const isTouchSafari = CSS.supports('-webkit-touch-callout', 'none')
    && window.matchMedia('(pointer: coarse)').matches;
  const portraitViewport = viewport?.content.replace(
    /initial-scale=([\d.]+)/,
    isTouchSafari ? 'initial-scale=$1, maximum-scale=$1' : '$&',
  );
  let holdsPortraitPosition = orientation.matches;
  let savedPosition = holdsPortraitPosition ? undefined : readPosition();
  let restoreFrame: number | undefined;

  function readPosition(): { top: number; url: string } {
    return { top: window.scrollY, url: window.location.href };
  }

  function rememberScroll(): void {
    // Safari reports the device rotation before the landscape media query updates.
    const isLandscape = window.screen.orientation?.type.startsWith('landscape');

    if (!holdsPortraitPosition && !isLandscape && !orientation.matches) {
      savedPosition = readPosition();
    }
  }

  function updateViewportFit(shouldCoverScreen: boolean): void {
    if (!viewport || !portraitViewport) {
      return;
    }

    viewport.content = shouldCoverScreen
      ? `${portraitViewport}, viewport-fit=cover`
      : portraitViewport;
  }

  function alignLandscapeViewport(): void {
    // Safari may keep the old safe-area offset when the viewport expands.
    const isUnzoomed = window.visualViewport?.scale === 1;

    if (!isUnzoomed || !orientation.matches || window.scrollX === 0) {
      return;
    }

    window.scrollTo({ left: 0, top: window.scrollY, behavior: 'instant' });
  }

  function restorePosition(): void {
    if (savedPosition?.url === window.location.href) {
      window.scrollTo({ top: savedPosition.top, behavior: 'instant' });
    }
  }

  function handleOrientationChange({ matches }: MediaQueryListEvent): void {
    if (restoreFrame !== undefined) {
      cancelAnimationFrame(restoreFrame);
      restoreFrame = undefined;
    }

    // Scroll events can arrive before the media query reports the return to portrait.
    holdsPortraitPosition = true;
    updateViewportFit(matches);

    if (matches) {
      return;
    }

    restorePosition();
    restoreFrame = requestAnimationFrame(() => {
      restoreFrame = requestAnimationFrame(() => {
        restorePosition();
        holdsPortraitPosition = false;
        restoreFrame = undefined;
        rememberScroll();
      });
    });
  }

  if (isTouchSafari || orientation.matches) {
    updateViewportFit(orientation.matches);
  }

  if (isTouchSafari) {
    // Safari ignores maximum-scale for pinches. Cancel the second contact
    // without adding a blocking touchmove listener to one-finger scrolling.
    window.addEventListener('touchstart', (event) => {
      if (event.touches.length < 2) {
        return;
      }

      const { pathname } = window.location;
      const isLandingOrPlayground = pathname === '/'
        || /^\/playground(?:\/|$)/i.test(pathname);

      if (isLandingOrPlayground) {
        event.preventDefault();
      }
    }, { capture: true, passive: false });
  }

  window.addEventListener('scroll', rememberScroll, { passive: true });
  window.visualViewport?.addEventListener('resize', alignLandscapeViewport);
  orientation.addEventListener('change', handleOrientationChange);
}
