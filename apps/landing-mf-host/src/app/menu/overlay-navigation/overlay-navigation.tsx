import useMediaQuery from '@mui/material/useMediaQuery';
import { type ReactElement, useMemo } from 'react';

import { OverlayLink } from './overlay-link';
import type { OverlayNavigationProps } from './overlay-navigation.props';
import {
  overlayNavigationClasses,
  OverlayNavigationStyles,
} from './overlay-navigation.styles';

export function OverlayNavigation({
  action,
  choices,
  id,
  isCompact,
  items,
  onClose,
  showActionsFirst,
}: OverlayNavigationProps): ReactElement {
  const isNarrow = useMediaQuery('(max-width: 900px)');

  const primaryItems = useMemo(() => (
    items.filter(({ label }) => label !== 'Playground')
  ), [items]);

  const actionItems = useMemo(() => [
    ...(action ? [action] : []),
    ...items.filter(({ label }) => label === 'Playground'),
  ], [
    action,
    items,
  ]);

  const renderedLinks = primaryItems.map((item) => (
    <OverlayLink
      href={item.href}
      icon={item.icon}
      key={item.label}
      label={item.label}
      onClick={item.onSelect ?? onClose}
    />
  ));

  const renderedActionLinks = actionItems.map((item) => (
    <OverlayLink
      href={item.href}
      icon={item.icon}
      isAction={item === action}
      key={item.label}
      label={item.label}
      onClick={item.onSelect ?? onClose}
    />
  ));

  const renderedMobileActions = isNarrow ? renderedActionLinks : null;

  const hasDesktopActions = !isNarrow && actionItems.length > 0;
  const hasLeadingActions = hasDesktopActions && showActionsFirst;

  const renderedDesktopActions = hasDesktopActions && (
    <div className={overlayNavigationClasses.actions}>
      {renderedActionLinks}
    </div>
  );

  const renderedLeadingActions = hasLeadingActions && renderedDesktopActions;
  const renderedTrailingActions = !hasLeadingActions && renderedDesktopActions;

  return (
    <OverlayNavigationStyles
      actionItemCount={actionItems.length}
      aria-label="Navigation drawer"
      component="nav"
      data-actions-first={hasLeadingActions || undefined}
      data-compact={isCompact || undefined}
      id={id}
      primaryItemCount={primaryItems.length}
    >
      <div className={overlayNavigationClasses.primary}>
        {renderedLinks}
        {renderedMobileActions}
      </div>
      <div className={overlayNavigationClasses.right}>
        {renderedLeadingActions}
        <div className={overlayNavigationClasses.choices}>
          {choices}
        </div>
        {renderedTrailingActions}
      </div>
    </OverlayNavigationStyles>
  );
}
