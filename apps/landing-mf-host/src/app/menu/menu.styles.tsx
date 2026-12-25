import { getSiteHeaderCss } from '@codegena/ui-unified/branding';
import Box from '@mui/material/Box';
import { styled } from '@mui/material/styles';

// language=postcss
export const MenuStyles = styled(Box)(({ theme }) => `
  & {
    ${getSiteHeaderCss(theme)}
    justify-content: space-between;
    left: 0;
    position: absolute;
    right: 0;
    top: 0;
    z-index: 10;
  }

  @media (max-width: 1000px) {
    & {
      gap: 0.5rem;
      padding-right: 4.75rem;
    }
  }

  @media (max-width: 900px) {
    & { height: 68px; }
  }
`);

// language=postcss
export const MenuFocusLayerStyles = styled(Box)(({ theme }) => `
  & {
    --menu-swipe-duration: 240ms;

    inset: 0;
    pointer-events: none;
    position: fixed;
    z-index: ${theme.zIndex.drawer};
  }

  @supports (-webkit-touch-callout: none) {
    @media (hover: none) and (pointer: coarse) {
      /* The drawer and toggle position themselves. Keep the focus layer off the edges. */
      & { position: static; }

      /* Keep the slide in document space without widening Safari's scroll area. */
      .MuiDrawer-docked {
        inset-inline: 0;
        overflow: clip;
        position: absolute;
        top: var(--menu-page-top);
      }

      .MuiDrawer-paper {
        position: relative;
      }
    }
  }
`);
