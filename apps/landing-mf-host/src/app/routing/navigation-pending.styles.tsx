import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { styled } from '@mui/material/styles';

import { playgroundSafariInset, safariStatusBarBleed } from '../safari-insets';

// language=postcss
export const NavigationPending = styled(Box)(({ theme }) => `
  background: ${theme.palette.background.paper};
  inset: 0;
  position: fixed;
  z-index: ${theme.zIndex.modal};

  @supports (-webkit-touch-callout: none) {
    @media (width <= 700px) and (hover: none) and (pointer: coarse) {
      &[data-playground-pending='true'] {
        ${playgroundSafariInset}
        --pending-status-bleed: ${safariStatusBarBleed};

        border-top: var(--pending-status-bleed) solid transparent;
        bottom: auto;
        box-sizing: border-box;
        height: calc(
          100dvh + var(--playground-bottom-inset) + var(--pending-status-bleed)
        );
        padding-bottom: var(--playground-bottom-inset);
        position: absolute;
        top: calc(var(--pending-page-top, 0px) - var(--pending-status-bleed));
        touch-action: none;
      }

      &[data-playground-pending='true'] > [role='status'] {
        min-height: 100%;
      }

    }
  }
`);

// language=postcss
export const NavigationCancelStyles = styled(Button)`
  bottom: calc(2rem + var(--playground-bottom-inset, 0px));
  left: 50%;
  position: absolute;
  transform: translateX(-50%);
`;
