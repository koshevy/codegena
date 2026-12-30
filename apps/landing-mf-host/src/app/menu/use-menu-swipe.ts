import { type RefObject, useEffect, useRef } from 'react';

interface SwipeGesture {
  id: number;
  startX: number;
  startY: number;
  width: number;
  lastX: number;
  lastTime: number;
  velocity: number;
  isDragging: boolean;
}

const edgeWidth = 26;
const directionThreshold = 8;
const flickVelocity = 0.45;
const flickTimeout = 85;

/**
 * Gives the drawer the horizontal gesture once a touch moves in its direction.
 */
export function useMenuSwipe(
  isOpen: boolean,
  onOpen: () => void,
  onClose: (() => void) | undefined,
  onStart?: () => void,
  isEnabled = true,
): RefObject<HTMLDivElement | null> {
  const surfaceRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const surface = surfaceRef.current;

    if (!isEnabled || !surface || (isOpen && !onClose)) {
      return;
    }

    const owner = surface.ownerDocument;
    const drawer = surface.querySelector<HTMLElement>('.SwipeOverlay__paper');
    let swipe: SwipeGesture | undefined;

    function containDrawerPan(event: TouchEvent): void {
      if (!drawer || !event.cancelable) {
        return;
      }

      // Safari can scroll the document when the drawer has no scroll range.
      if (drawer.scrollHeight <= drawer.clientHeight) {
        event.preventDefault();
      }
    }

    function resetSwipe(): void {
      swipe = undefined;
      owner.removeEventListener('touchmove', moveSwipe);

      if (surface) {
        delete surface.dataset['dragging'];
        surface.style.removeProperty('--menu-swipe-x');
      }
    }

    function startSwipe(event: TouchEvent): void {
      if (swipe) {
        resetSwipe();
      }

      const [touch] = event.touches;
      const target = event.target;

      if (!touch || event.defaultPrevented || event.touches.length !== 1
        || !(target instanceof Element)
        || owner.querySelector('[data-peel-drawer]')) {
        return;
      }

      const width = window.innerWidth;
      const isInDrawer = !!surface?.contains(target) && touch.clientX <= width / 2;
      const modal = target.closest(
        '[aria-modal="true"], [role="alertdialog"], .MuiBackdrop-root, .PortraitNotice',
      );
      const isAtEntry = !modal && touch.clientX >= width - edgeWidth;
      const canStart = isOpen ? isInDrawer : isAtEntry;

      if (!canStart) {
        return;
      }

      swipe = {
        id: touch.identifier,
        startX: touch.clientX,
        startY: touch.clientY,
        width,
        lastX: touch.clientX,
        lastTime: event.timeStamp,
        velocity: 0,
        isDragging: false,
      };
      owner.addEventListener('touchmove', moveSwipe, { passive: false });
    }

    function moveSwipe(event: TouchEvent): void {
      const [touch] = event.touches;

      if (!swipe || !touch || !surface || swipe.id !== touch.identifier) {
        return;
      }

      const delta = touch.clientX - swipe.startX;

      if (!swipe.isDragging) {
        const horizontalDistance = Math.abs(delta);
        const verticalDistance = Math.abs(touch.clientY - swipe.startY);

        if (Math.max(horizontalDistance, verticalDistance) < directionThreshold) {
          return;
        }

        const canMoveDrawer = isOpen ? delta > 0 : delta < 0;

        const isVertical = verticalDistance >= horizontalDistance;

        if (!canMoveDrawer || isVertical || !event.cancelable) {
          resetSwipe();

          return;
        }

        if (!isOpen) {
          onStart?.();
        }

        if (onStart) {
          surface.dataset['dragging'] = '';
        }
        swipe.isDragging = true;
      }

      if (event.cancelable) {
        event.preventDefault();
      }

      const elapsed = event.timeStamp - swipe.lastTime;

      if (elapsed > 0) {
        const velocity = (touch.clientX - swipe.lastX) / elapsed;

        swipe.velocity = 0.4 * swipe.velocity + 0.6 * velocity;
      }

      swipe.lastX = touch.clientX;
      swipe.lastTime = event.timeStamp;

      if (onStart) {
        const offset = (isOpen ? 0 : swipe.width) + delta;
        const translation = Math.min(swipe.width, Math.max(0, offset));

        surface.style.setProperty('--menu-swipe-x', `${translation}px`);
      }
    }

    function finishSwipe(event: TouchEvent): void {
      const [touch] = event.changedTouches;

      if (!swipe || !touch || swipe.id !== touch.identifier) {
        return;
      }

      const { isDragging, lastX, lastTime, velocity, width } = swipe;

      resetSwipe();

      if (!isDragging) {
        return;
      }

      const releaseElapsed = event.timeStamp - lastTime;
      const releaseDistance = touch.clientX - lastX;

      // Safari can report the final movement only when the finger lifts.
      const releaseVelocity = releaseDistance !== 0 && releaseElapsed > 0
        ? 0.4 * velocity + 0.6 * (releaseDistance / releaseElapsed)
        : velocity;
      const hasFlicked = releaseElapsed <= flickTimeout
        && Math.abs(releaseVelocity) >= flickVelocity;

      const shouldOpen = hasFlicked ? releaseVelocity < 0 : touch.clientX <= width / 2;

      if (isOpen === shouldOpen) {
        return;
      }

      if (shouldOpen) {
        onOpen();
      }
      else {
        onClose?.();
      }
    }

    if (isOpen) {
      drawer?.addEventListener('touchmove', containDrawerPan, { passive: false });
    }

    owner.addEventListener('touchstart', startSwipe, { passive: true });
    owner.addEventListener('touchend', finishSwipe);
    owner.addEventListener('touchcancel', resetSwipe);

    return () => {
      resetSwipe();
      drawer?.removeEventListener('touchmove', containDrawerPan);
      owner.removeEventListener('touchstart', startSwipe);
      owner.removeEventListener('touchend', finishSwipe);
      owner.removeEventListener('touchcancel', resetSwipe);
    };
  }, [
    isEnabled,
    isOpen,
    onClose,
    onOpen,
    onStart,
  ]);

  return surfaceRef;
}
