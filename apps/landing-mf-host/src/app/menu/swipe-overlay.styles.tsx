import { styled } from '@mui/material/styles';

import { overlayClasses, overlayPaperStyles } from './overlay-paper.styles';
import { safariStatusBarBleed } from '../safari-insets';

export const swipeOverlayClasses = {
  clip: 'SwipeOverlay__clip',
  paper: 'SwipeOverlay__paper',
} as const;

// language=postcss
export const SwipeOverlayStyles = styled('div')(({ theme }) => `
  .${swipeOverlayClasses.clip} {
    inset: 0;
    overflow: clip;
    pointer-events: none;
    position: fixed;
    z-index: ${theme.zIndex.drawer};
  }

  .${swipeOverlayClasses.paper} {
    ${overlayPaperStyles(theme)}
    --compact-theme-margin-start: 1.5rem;
    touch-action: pan-y;
    transform: translate3d(var(--menu-swipe-x, var(--menu-rest-x, 100%)), 0, 0);
    transition: transform var(--menu-swipe-duration) cubic-bezier(0.2, 0.7, 0.2, 1),
      visibility 0s var(--menu-swipe-duration);
    visibility: hidden;
  }

  .${overlayClasses.content} {
    display: flex;
    flex-direction: column;
    min-height: 100%;
  }

  .${overlayClasses.content} > :last-child { margin-top: auto; }

  &[data-open] {
    --menu-rest-x: 0px;
  }

  &[data-open] .${swipeOverlayClasses.paper},
  &[data-dragging] .${swipeOverlayClasses.paper} {
    transition-delay: 0s;
    visibility: visible;
  }

  &[data-dragging] .${swipeOverlayClasses.paper} {
    transition: none;
  }

  @supports (-webkit-touch-callout: none) {
    @media (hover: none) and (pointer: coarse) {
      & {
        --menu-status-bar-bleed: ${safariStatusBarBleed};
      }

      .${swipeOverlayClasses.clip} {
        inset: calc(var(--menu-page-top) - var(--menu-status-bar-bleed)) 0 auto;
        position: absolute;
      }

      .${swipeOverlayClasses.paper} {
        /* Match Safari's canvas paint at the top of the document. */
        background-image: linear-gradient(
          ${theme.palette.background.default} var(--menu-status-bar-bleed),
          ${theme.palette.background.paper} calc(var(--menu-status-bar-bleed) + 0.75rem)
        );
        background-origin: border-box;
        border-top: var(--menu-status-bar-bleed) solid transparent;
        height: calc(
          100dvh + var(--overlay-toolbar-overhang) + var(--menu-status-bar-bleed)
        );
      }

      html:has(&[data-open]),
      html:has(&[data-open]) > body {
        background-color: ${theme.palette.background.paper};
      }
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .${swipeOverlayClasses.paper} { transition: none; }
  }
`);
