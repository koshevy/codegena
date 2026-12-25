import Drawer from '@mui/material/Drawer';
import { alpha, styled } from '@mui/material/styles';

import { safariStatusBarBleed } from '../../safari-insets';
import { safariToolbarBleed } from '../feature-story';

export const peelDrawerClasses = {
  content: 'PeelDrawer__content',
} as const;

// language=postcss
export const PeelDrawerStyles = styled(Drawer)(({ theme }) => `
  & .MuiBackdrop-root {
    backdrop-filter: blur(3px);
    background: linear-gradient(
      160deg,
      ${alpha(theme.palette.primary.light, 0.38)},
      ${alpha(theme.palette.common.black, 0.5)}
    );
  }

  & .MuiDrawer-paper {
    background: transparent;
    border: 0;
    border-radius: 16px 16px 0 0;
    box-shadow: none;
    height: min(66.6667dvh, var(--landing-peel-fit-height, 66.6667dvh));
    overflow: hidden;
  }

  @supports (-webkit-touch-callout: none) and (animation-timeline: view()) {
    @media (width <= 700px) and (hover: none) and (pointer: coarse) {
      /* Keep the modal in document space so Safari paints under its address bar. */
      &.MuiModal-root {
        --peel-toolbar-inset: ${safariToolbarBleed};

        bottom: auto;
        height: calc(100dvh + ${safariToolbarBleed});
        position: absolute;
        top: var(--landing-peel-document-top);
      }

      & .MuiBackdrop-root,
      & .MuiDrawer-paper {
        position: absolute;
      }

      & .MuiBackdrop-root {
        top: calc(0px - ${safariStatusBarBleed});
      }

      & .MuiDrawer-paper {
        height: calc(66.6667dvh + ${safariToolbarBleed});
      }
    }
  }

  & .${peelDrawerClasses.content} {
    height: 100%;
  }

  & .${peelDrawerClasses.content} > div {
    height: 100%;
  }
`);
