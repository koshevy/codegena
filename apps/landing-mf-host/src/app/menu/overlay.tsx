import ArrowOutwardIcon from '@mui/icons-material/ArrowOutward';
import Box from '@mui/material/Box';
import useMediaQuery from '@mui/material/useMediaQuery';
import type { ReactElement, ReactNode, Ref } from 'react';

import {
  menuAction,
  menuItems,
  repositoryHref,
} from './menu-items';
import { OverlayFooter } from './overlay-footer';
import { OverlayNavigation, type OverlayNavigationItem } from './overlay-navigation';
import { overlayClasses } from './overlay-paper.styles';
import { OverlayStyles } from './overlay.styles';
import { ThemeChoices } from './theme-choices';

interface OverlayProps {
  choices?: ReactNode;
  insideSwipePanel?: boolean;
  items?: readonly OverlayNavigationItem[];
  lastLinkRef?: Ref<HTMLAnchorElement>;
  navigationId: string;
  onClose: () => void;
  open: boolean;
  showAction?: boolean;
}

const action: OverlayNavigationItem = { ...menuAction, icon: ArrowOutwardIcon };

function clearOverlayTransitionState(paper: HTMLElement): void {
  delete paper.dataset['transitionState'];
}

function markOverlayEntered(paper: HTMLElement): void {
  paper.dataset['transitionState'] = 'entered';
}

/**
 * Full-page navigation with contact and social links.
 */
export function Overlay({
  choices,
  insideSwipePanel = false,
  items = menuItems,
  lastLinkRef,
  navigationId,
  onClose,
  open,
  showAction = true,
}: OverlayProps): ReactElement {
  const isCompact = useMediaQuery('(max-width: 700px) and (pointer: coarse)');
  const visibleItems = isCompact
    ? items.filter(({ href }) => href !== repositoryHref)
    : items;

  const hasOnlyThemeChoices = !choices;
  const shouldShowThemeChoices = hasOnlyThemeChoices || isCompact;

  const renderedTheme = shouldShowThemeChoices && (
    <ThemeChoices
      isCompact={isCompact}
      onSelect={isCompact ? undefined : onClose}
    />
  );

  const renderedChoices = (
    <>
      {renderedTheme}
      {choices}
    </>
  );

  const renderedContent = (
    <>
      <OverlayNavigation
        action={showAction ? action : undefined}
        choices={renderedChoices}
        id={navigationId}
        isCompact={isCompact}
        items={visibleItems}
        onClose={onClose}
        showActionsFirst={hasOnlyThemeChoices}
      />
      <OverlayFooter
        lastLinkRef={lastLinkRef}
        onClose={onClose}
      />
    </>
  );

  if (insideSwipePanel) {
    return renderedContent;
  }

  const renderedRegion = (
    <Box
      aria-label="Navigation overlay"
      className={overlayClasses.content}
      role="region"
    >
      {renderedContent}
    </Box>
  );

  return (
    <OverlayStyles
      anchor="right"
      data-lenis-prevent
      open={open}
      SlideProps={{
        appear: true,
        onEnter: clearOverlayTransitionState,
        onEntered: markOverlayEntered,
        onExit: clearOverlayTransitionState,
      }}
      variant="persistent"
    >
      {renderedRegion}
    </OverlayStyles>
  );
}
