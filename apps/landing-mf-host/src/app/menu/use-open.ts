import { useLenis } from 'lenis/react';
import { type RefObject, useCallback, useLayoutEffect, useRef, useState } from 'react';

interface OpenState {
  closeMenu: () => void;
  hasOpened: boolean;
  isOpen: boolean;
  lastLinkRef: RefObject<HTMLAnchorElement | null>;
  openMenu: () => void;
  pageScrollTop: number;
  prepareSwipe: () => void;
  toggleRef: RefObject<HTMLButtonElement | null>;
  toggleMenu: () => void;
}

/**
 * Keeps page scrolling and Escape handling in sync with the menu layer.
 */
export function useOpen(
  pageContentRef: RefObject<HTMLElement | null>,
  cookieNoticeRef?: RefObject<HTMLElement | null>,
): OpenState {
  const lenis = useLenis();
  const [menuState, setMenuState] = useState<'unopened' | 'open' | 'closed'>('unopened');
  const [pageScrollTop, setPageScrollTop] = useState(0);
  const lastLinkRef = useRef<HTMLAnchorElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const isOpen = menuState === 'open';

  const closeMenu = useCallback((): void => {
    setMenuState('closed');
    toggleRef.current?.focus({ preventScroll: true });
  }, []);

  const capturePageScroll = useCallback((): void => {
    setPageScrollTop(window.scrollY);
  }, []);

  const openMenu = useCallback((): void => {
    capturePageScroll();
    setMenuState('open');
    toggleRef.current?.focus({ preventScroll: true });
  }, [capturePageScroll]);

  const prepareSwipe = useCallback((): void => {
    capturePageScroll();
    setMenuState((current) => current === 'unopened' ? 'closed' : current);
  }, [capturePageScroll]);

  const toggleMenu = isOpen ? closeMenu : openMenu;

  const handleKeyDown = useCallback((event: KeyboardEvent): void => {
    if (event.key === 'Escape') {
      closeMenu();

      return;
    }

    if (event.key !== 'Tab') {
      return;
    }

    const wrappedTarget = event.shiftKey
      ? document.activeElement === toggleRef.current && lastLinkRef.current
      : document.activeElement === lastLinkRef.current && toggleRef.current;

    if (wrappedTarget) {
      event.preventDefault();
      wrappedTarget.focus({ preventScroll: true });
    }
  }, [closeMenu]);

  useLayoutEffect(() => {
    if (!isOpen) {
      return;
    }

    const viewportStyle = document.documentElement.style;
    const previousOverflowY = viewportStyle.overflowY;
    const inactiveContent = [pageContentRef.current, cookieNoticeRef?.current]
      .filter((element) => element != null)
      .map((element) => ({ element, wasInert: element.inert }));
    const wasLenisRunning = !!lenis && !lenis.isStopped;

    if (wasLenisRunning) {
      lenis.stop();
    }

    // Lock the viewport so the body does not become a sticky scroll container.
    viewportStyle.overflowY = 'hidden';

    inactiveContent.forEach(({ element }) => {
      element.inert = true;
    });

    document.addEventListener('keydown', handleKeyDown, true);

    return () => {
      viewportStyle.overflowY = previousOverflowY;
      document.removeEventListener('keydown', handleKeyDown, true);

      inactiveContent.forEach(({ element, wasInert }) => {
        element.inert = wasInert;
      });

      if (wasLenisRunning) {
        lenis.start();
      }
    };
  }, [
    cookieNoticeRef,
    handleKeyDown,
    isOpen,
    lenis,
    pageContentRef,
  ]);

  return {
    closeMenu,
    hasOpened: menuState !== 'unopened',
    isOpen,
    lastLinkRef,
    openMenu,
    pageScrollTop,
    prepareSwipe,
    toggleMenu,
    toggleRef,
  };
}
