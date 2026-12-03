import Typography from '@mui/material/Typography';
import FocusTrap from '@mui/material/Unstable_TrapFocus';
import useMediaQuery from '@mui/material/useMediaQuery';
import {
  type CSSProperties,
  type ReactElement,
  type RefObject,
  Suspense,
  useId,
} from 'react';

import { Actions } from './actions';
import { LazyOverlay, LazySwipeOverlay } from './lazy-overlay';
import { Links } from './links';
import {
  menuClasses,
  MenuFocusLayerStyles,
  MenuStyles,
} from './menu.styles';
import { Toggle } from './toggle';
import { useHeaderVisibility } from './use-header-visibility';
import { useOpen } from './use-open';

interface MenuProps {
  cookieNoticeRef?: RefObject<HTMLElement | null>;
  hasPainted: boolean;
  pageContentRef: RefObject<HTMLElement | null>;
}

/**
 * Top navigation and a drawer control when the header leaves view.
 */
export function Menu({
  cookieNoticeRef,
  hasPainted,
  pageContentRef,
}: MenuProps): ReactElement {
  const navigationId = useId();
  const isPhoneMenu = useMediaQuery('(max-width: 700px) and (pointer: coarse)');

  const {
    closeMenu,
    hasOpened,
    isOpen,
    lastLinkRef,
    openMenu,
    pageScrollTop,
    prepareSwipe,
    toggleMenu,
    toggleRef,
  } = useOpen(pageContentRef, cookieNoticeRef);

  const {
    headerRef,
    isHeaderOutOfView,
  } = useHeaderVisibility();

  const isDetached = isHeaderOutOfView && !isOpen;
  const focusLayerStyle: CSSProperties & { '--menu-page-top': string } = {
    '--menu-page-top': `${pageScrollTop}px`,
  };

  const renderedDesktopNavigation = <Links />;

  const renderedMobileHint = (
    <Typography
      className={menuClasses.mobileHint}
      variant="caption"
    >
      OpenAPI / TypeScript
    </Typography>
  );

  const renderedDrawerToggle = (
    <Toggle
      buttonRef={toggleRef}
      isDetached={isDetached}
      isOpen={isOpen}
      navigationId={navigationId}
      onClick={toggleMenu}
    />
  );

  const renderedDrawerNavigation = hasOpened && (
    <Suspense fallback={null}>
      <LazyOverlay
        insideSwipePanel={isPhoneMenu}
        lastLinkRef={lastLinkRef}
        navigationId={navigationId}
        onClose={closeMenu}
        open={isOpen}
      />
    </Suspense>
  );

  const canRenderSwipeOverlay = isPhoneMenu && (hasPainted || hasOpened);

  const renderedSwipeOverlay = canRenderSwipeOverlay && (
    <Suspense fallback={null}>
      <LazySwipeOverlay
        onClose={closeMenu}
        onOpen={openMenu}
        onStart={prepareSwipe}
        open={isOpen}
      >
        {renderedDrawerNavigation}
      </LazySwipeOverlay>
    </Suspense>
  );

  return (
    <>
      <MenuStyles
        aria-label="Landing navigation"
        component="header"
        inert={isOpen}
        ref={headerRef}
      >
        {renderedMobileHint}
        {renderedDesktopNavigation}
        <Actions />
      </MenuStyles>
      <FocusTrap
        disableAutoFocus
        disableRestoreFocus
        open={isOpen}
      >
        <MenuFocusLayerStyles style={focusLayerStyle}>
          {renderedDrawerToggle}
          {renderedSwipeOverlay || renderedDrawerNavigation}
        </MenuFocusLayerStyles>
      </FocusTrap>
    </>
  );
}
