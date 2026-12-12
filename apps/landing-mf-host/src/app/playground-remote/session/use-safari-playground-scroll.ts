import { type RefObject, useLayoutEffect } from 'react';

import { safariPlaygroundPortrait } from '../../safari-insets';

function canScrollVertically(element: EventTarget, delta: number): boolean {
  if (
    !(element instanceof HTMLElement)
    || element === document.body
    || element === document.documentElement
  ) {
    return false;
  }

  const room = delta > 0
    ? element.scrollTop
    : element.scrollHeight - element.clientHeight - element.scrollTop;

  return room > 1 && /^(auto|scroll)$/.test(getComputedStyle(element).overflowY);
}

export function useSafariPlaygroundScroll(
  artworkRef: RefObject<HTMLDivElement | null>,
  surfaceRef: RefObject<HTMLDivElement | null>,
  example: string | undefined,
): void {
  useLayoutEffect(() => {
    if (!CSS.supports('-webkit-touch-callout', 'none')) {
      return;
    }

    const artwork = artworkRef.current;
    const surface = surfaceRef.current;

    if (!artwork || !surface) {
      return;
    }

    const portrait = window.matchMedia(safariPlaygroundPortrait);
    const viewport = window.visualViewport;
    let previousTouch: Touch | undefined;
    let frame = 0;

    const updateViewport = (): void => {
      frame = 0;

      if (!portrait.matches) {
        delete surface.dataset['playgroundKeyboard'];
        surface.style.removeProperty('--playground-visual-height');

        return;
      }

      const height = viewport?.height ?? document.documentElement.clientHeight;
      const isKeyboardOpen = document.documentElement.clientHeight - height > 100;

      const textInput = document.activeElement
        ?.closest('input, textarea, [contenteditable="true"]');
      const hasPlaygroundInput = !!textInput && surface.contains(textInput);
      const resizesPanels = isKeyboardOpen && hasPlaygroundInput;

      surface.toggleAttribute('data-playground-keyboard', resizesPanels);

      if (resizesPanels) {
        surface.style.setProperty('--playground-visual-height', `${height}px`);

        return;
      }

      surface.style.removeProperty('--playground-visual-height');

      // Leave Safari's document position alone while search owns text focus.
      if (isKeyboardOpen || (textInput && !hasPlaygroundInput)) {
        return;
      }

      const top = artwork.offsetHeight;

      if (!viewport?.offsetTop && Math.abs(window.scrollY - top) > 1) {
        window.scrollTo({ top, behavior: 'instant' });
      }
    };

    const scheduleViewportUpdate = (): void => {
      frame ||= window.requestAnimationFrame(updateViewport);
    };

    const startPan = (event: TouchEvent): void => {
      [previousTouch] = event.touches;

      if (!portrait.matches || !(event.target instanceof Element)) {
        return;
      }

      if (!surface.contains(event.target)) {
        return;
      }

      const input = event.target.closest('.Playground__source .monaco-editor')
        ?.querySelector<HTMLTextAreaElement>('textarea.inputarea');

      if (!input || Object.hasOwn(input, 'focus')) {
        return;
      }

      // Monaco focuses its own input when the tap finishes.
      const focus = input.focus.bind(input);

      input.focus = (options) => focus(
        portrait.matches ? { ...options, preventScroll: true } : options,
      );
    };

    function focusTreeItemWithoutScrolling(event: MouseEvent): void {
      const target = event.target;

      if (!portrait.matches || !event.detail || !(target instanceof Element)) {
        return;
      }

      const button = target.closest(
        '.Playground__generated button.MuiTreeItem-iconContainer',
      );

      // Focus the row before MUI handles the tap so Safari keeps the document still.
      button?.closest<HTMLElement>('[role="treeitem"]')?.focus({ preventScroll: true });
    }

    function containDocumentPan(event: TouchEvent): void {
      const [touch] = event.touches;
      const previous = previousTouch;

      previousTouch = touch;

      if (
        !touch || !previous || !event.cancelable || event.defaultPrevented
        || event.touches.length !== 1 || touch.identifier !== previous.identifier
        || !portrait.matches
      ) {
        return;
      }

      const deltaY = touch.clientY - previous.clientY;
      const deltaX = touch.clientX - previous.clientX;

      if (Math.abs(deltaY) <= Math.abs(deltaX)) {
        return;
      }

      // Preserve nested panel scrolling and stop vertical gestures escaping to Safari.
      if (event.composedPath().every((target) => !canScrollVertically(target, deltaY))) {
        event.preventDefault();
      }
    }

    // Align after router restoration, before the next paint.
    scheduleViewportUpdate();
    window.addEventListener('pageshow', scheduleViewportUpdate);
    portrait.addEventListener('change', scheduleViewportUpdate);
    viewport?.addEventListener('resize', scheduleViewportUpdate);
    viewport?.addEventListener('scroll', scheduleViewportUpdate, { passive: true });
    surface.addEventListener('click', focusTreeItemWithoutScrolling, true);
    document.addEventListener('focusout', scheduleViewportUpdate);
    document.addEventListener('touchstart', startPan, { capture: true, passive: true });
    document.addEventListener('touchmove', containDocumentPan, { passive: false });

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('pageshow', scheduleViewportUpdate);
      portrait.removeEventListener('change', scheduleViewportUpdate);
      viewport?.removeEventListener('resize', scheduleViewportUpdate);
      viewport?.removeEventListener('scroll', scheduleViewportUpdate);
      surface.removeEventListener('click', focusTreeItemWithoutScrolling, true);
      document.removeEventListener('focusout', scheduleViewportUpdate);
      document.removeEventListener('touchstart', startPan, true);
      document.removeEventListener('touchmove', containDocumentPan);
    };
  }, [artworkRef, example, surfaceRef]);
}
