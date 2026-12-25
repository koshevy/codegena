import Box from '@mui/material/Box';
import Modal from '@mui/material/Modal';
import { styled } from '@mui/material/styles';

import { toggleClasses } from './toggle.styles';
import { safariPlaygroundPortrait } from '../safari-insets';

// language=postcss
export const EmbeddedMenuModal = styled(Modal)`
  @supports (-webkit-touch-callout: none) {
    @media ${safariPlaygroundPortrait} {
      && .MuiDrawer-paper {
        --overlay-toolbar-overhang: 0px;

        height: 100dvh;
      }
    }
  }
`;

// language=postcss
export const EmbeddedMenuDialog = styled(Box)(({ theme }) => `
  && > .${toggleClasses.open} {
    background-color: ${theme.palette.background.paper};
    height: 38px;
    right: ${theme.spacing(3)};
    top: 13px;
    width: 38px;

    @supports (position-anchor: --playground-menu-button) {
      height: anchor-size(height, 38px);
      left: anchor(left, calc(100% - ${theme.spacing(3)} - 38px));
      position-anchor: --playground-menu-button;
      right: auto;
      top: anchor(top, 13px);
      width: anchor-size(width, 38px);
    }

    @supports (-webkit-touch-callout: none) and (top: anchor(top)) {
      @media ${safariPlaygroundPortrait} {
        /* The portaled button uses viewport coordinates on iPhone Safari. */
        position-anchor: auto;
      }
    }

    &:hover,
    &:active {
      background-color: color-mix(
        in srgb,
        ${theme.palette.background.paper} 92%,
        ${theme.palette.text.primary}
      );
    }
  }
`);
