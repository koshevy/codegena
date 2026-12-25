import Box from '@mui/material/Box';
import { alpha, styled } from '@mui/material/styles';

import {
  playgroundSafariInset,
  safariPlaygroundHeight,
  safariPlaygroundPortrait,
  safariStatusBarBleed,
} from '../../safari-insets';

export const playgroundViewportClass = 'PlaygroundSession__viewport';

// language=postcss
export const PlaygroundDocumentStyles = styled('div')`
  &,
  & > .${playgroundViewportClass} {
    display: contents;
  }

  @supports (-webkit-touch-callout: none) and (top: anchor(top)) {
    @media ${safariPlaygroundPortrait} {
      & {
        display: flow-root;
        overflow: clip;
        overflow-clip-margin: calc(${safariPlaygroundHeight} - 100dvh);
        position: relative;
      }

      &::before {
        anchor-name: --playground-viewport;
        content: '';
        display: block;
        position: sticky;
        top: 0;
      }

      & > .${playgroundViewportClass} {
        /* Keep the fixed panel paint in the document behind Safari’s toolbar. */
        contain: layout;
        display: block;
        height: ${safariPlaygroundHeight};
        inset-inline: 0;
        position: absolute;
        position-anchor: --playground-viewport;
        top: anchor(top);
      }
    }
  }
`;

// language=postcss
export const PlaygroundSessionStyles = styled(Box)(({ theme }) => `
  background: ${theme.palette.background.paper};
  display: flex;
  flex-direction: column;
  height: 100dvh;
  overflow: hidden;
  width: 100%;

  & > main {
    display: flex;
    flex: 1;
    min-height: 0;
  }

  & > main > * {
    min-height: 0;
    width: 100%;
  }

  @supports (-webkit-touch-callout: none) {
    @media (width <= 700px) and (hover: none) and (pointer: coarse) {
      & {
        ${playgroundSafariInset}
        inset-inline: 0;
        overflow: clip;
        position: fixed;
        top: 0;
      }

      &[data-playground-keyboard] {
        --playground-bottom-inset: 0px;

        height: var(--playground-visual-height, 100dvh);
      }

      @media (orientation: portrait) {
        /* Let Safari sample the artwork behind the fixed surface during keyboard use. */
        & { background: transparent; }

        body:has([data-playground-menu-open]) &::after {
          background: ${theme.palette.background.paper};
          content: '';
          inset: 100dvh 0 0;
          pointer-events: none;
          position: absolute;
          z-index: 1;
        }

        &:not([data-playground-keyboard]) .Playground__source
          .monaco-editor textarea.inputarea:not(.ime-input) {
          /* Keep Safari's keyboard focus target inside the visible editor. */
          top: 0 !important;
        }
      }

      &[role='dialog'] [aria-label='Playground toolbar'] {
        /* A pan on fixed controls must never move the document. */
        touch-action: pan-x pinch-zoom;
      }

      & > main > * {
        height: 100%;
        overflow: clip;
      }
    }
  }
`);

// language=postcss
export const PlaygroundSafariArtworkStyles = styled('div')(({ theme }) => `
  display: none;

  @supports (-webkit-touch-callout: none) {
    @media ${safariPlaygroundPortrait} {
      & {
        background:
          radial-gradient(
            ellipse at 34% 70%,
            ${alpha(theme.palette.info.main, 0.21)},
            transparent 59%
          ),
          radial-gradient(
            ellipse at 66% 70%,
            ${alpha(theme.palette.secondary.main, 0.19)},
            transparent 59%
          ),
          ${theme.palette.background.paper};
        box-sizing: border-box;
        display: grid;
        height: ${safariStatusBarBleed};
        /* Keep the scroll range Safari needs to paint the wordmark above the viewport. */
        margin-bottom: ${safariPlaygroundHeight};
        padding-bottom: 0.35rem;
        place-items: end center;
      }

      & > svg {
        opacity: 0.78;
        width: min(53vw, 13rem);
      }
    }
  }
`);
