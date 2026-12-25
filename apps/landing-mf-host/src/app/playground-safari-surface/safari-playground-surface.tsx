import GlobalStyles from '@mui/material/GlobalStyles';
import type { CSSObject, Theme } from '@mui/material/styles';
import type { ReactElement } from 'react';

import { safariPlaygroundPortrait } from '../safari-insets';

function getSafariPlaygroundSurface({ palette }: Theme): CSSObject {
  return {
    '@supports (-webkit-touch-callout: none)': {
      [`@media ${safariPlaygroundPortrait}`]: {
        'html:has([data-playground-surface]), body:has([data-playground-surface])': {
          backgroundColor: palette.background.paper,
        },
        // Safari extends a fixed surface behind its native address bar.
        '[data-playground-toolbar-paint]': {
          backgroundColor: palette.background.paper,
          bottom: 0,
          display: 'block',
          height: '2rem',
          insetInline: 0,
          pointerEvents: 'none',
          position: 'fixed',
        },
        'html:has([data-playground-surface])': {
          overflowAnchor: 'none',
          overflowY: 'hidden',
          overscrollBehavior: 'none',
        },
        'body:has([data-playground-menu-open]) [data-playground-status-artwork]': {
          'background': palette.background.paper,
          '& > svg': { visibility: 'hidden' },
        },
      },
    },
  };
}

export function SafariPlaygroundSurface(): ReactElement {
  return <GlobalStyles styles={getSafariPlaygroundSurface} />;
}
