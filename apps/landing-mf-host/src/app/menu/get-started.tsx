import ArrowOutwardIcon from '@mui/icons-material/ArrowOutward';
import type { ReactElement } from 'react';

import { GetStartedStyles } from './get-started.styles';
import { menuAction } from './menu-items';
import { HostLink } from '../navigation';

interface GetStartedProps {
  isMobileOnly?: boolean;
}

export function GetStarted({ isMobileOnly }: GetStartedProps): ReactElement {
  const action = isMobileOnly ? { href: '/docs', label: 'DOCS' } : menuAction;
  const renderedIcon = <ArrowOutwardIcon aria-hidden />;

  return (
    <GetStartedStyles
      aria-description={
        isMobileOnly ? undefined : 'Open the Codegena getting started guide.'
      }
      component={HostLink}
      data-mobile-only={isMobileOnly || undefined}
      endIcon={renderedIcon}
      href={action.href}
      size="small"
      variant="outlined"
    >
      {action.label}
    </GetStartedStyles>
  );
}
