import Drawer from '@mui/material/Drawer';
import { alpha, styled } from '@mui/material/styles';

export const searchDrawerClasses = {
  root: 'SearchDrawer__root',
  search: 'SearchDrawer__search',
};

// language=postcss
export const SearchDrawerStyles = styled(Drawer)(
  ({ theme }) => `
  & {
    --search-drawer-width: min(50rem, calc(100% - 2rem));

    /* Search must remain clickable above an embedded application's modal. */
    z-index: ${theme.zIndex.modal + 1};
  }

  & .MuiBackdrop-root {
    backdrop-filter: blur(3px);
    background: linear-gradient(
      160deg,
      ${alpha(theme.palette.primary.dark, 0.38)},
      ${alpha(theme.palette.common.black, 0.5)}
    );
  }

  & .MuiDrawer-paper {
    background: radial-gradient(
      circle,
      ${alpha(theme.palette.background.paper, 0.8)} 63%,
      ${alpha(theme.palette.background.paper, 0.96)} 90%
    );
    border: 0;
    border-radius: 0 0 0.8rem 0.8rem;
    box-sizing: border-box;
    box-shadow: ${theme.shadows[16]};
    left: 50%;
    overflow: visible;
    padding: 0.5rem 0.5rem 0.55rem;
    right: auto;
    translate: -50% 0;
    width: var(--search-drawer-width);
  }

  & .${searchDrawerClasses.search} {
    min-width: 0;
  }

  & .MuiAutocomplete-paper {
    margin-top: ${theme.spacing(5)};
  }

  & .MuiOutlinedInput-root {
    background: ${alpha(theme.palette.primary.main, 0.04)};
    border-radius: ${theme.shape.borderRadius * 1.5}px;
    font-size: ${theme.typography.body2.fontSize};
    min-height: 2.75rem;
  }

  @supports (-webkit-touch-callout: none) {
    @media (hover: none) and (pointer: coarse) {
      & .MuiOutlinedInput-input {
        font-size: max(16px, 1em);
      }

      &.MuiModal-root {
        --search-status-inset: max(4rem, env(safe-area-inset-top));

        /* Paint the scrim in document space behind Safari’s toolbar. */
        bottom: auto;
        height: calc(100lvh + max(4rem, env(safe-area-inset-bottom)));
        position: absolute;
        top: var(--search-overlay-top, 0);
      }

      & .MuiBackdrop-root {
        position: absolute;
        top: calc(-1 * var(--search-status-inset));
        touch-action: none;
      }

      & .MuiDrawer-paper {
        /* Keep the native caret in the same coordinate system as the search field. */
        inset-inline: 0;
        margin-inline: auto;
        position: absolute;
        top: var(--search-viewport-top, 0);
        translate: none;
      }

      @media (width <= 700px) and (orientation: portrait) {
        & {
          --search-drawer-fill: ${alpha(theme.palette.background.paper, 0.92)};
        }

        &[data-search-keyboard] {
          --search-drawer-fill: ${theme.palette.background.paper};
        }

        /* Fade with the backdrop while the search panel slides into place. */
        & .MuiBackdrop-root::before {
          background: linear-gradient(
            ${alpha(theme.palette.background.paper, 0.5)},
            var(--search-drawer-fill)
          );
          content: '';
          height: var(--search-status-inset);
          inset-inline: 0;
          margin-inline: auto;
          pointer-events: none;
          position: absolute;
          top: var(--search-viewport-top, 0);
          width: var(--search-drawer-width);
        }

        /* At the document start Safari fills its status bar with the page color. */
        &[data-search-at-scroll-origin][data-search-keyboard] .MuiBackdrop-root::after {
          background: linear-gradient(
            var(--search-drawer-fill) 0.5rem,
            transparent
          );
          content: '';
          height: 3rem;
          inset-inline: 0;
          pointer-events: none;
          position: absolute;
          top: calc(var(--search-status-inset) + var(--search-viewport-top, 0px));
        }

        & .MuiDrawer-paper {
          background: var(--search-drawer-fill);
        }
      }

      & .MuiAutocomplete-listbox {
        overscroll-behavior-y: contain;
      }

      &[data-search-keyboard] :is(.MuiDrawer-paper, .MuiAutocomplete-paper) {
        background: ${theme.palette.background.paper};
      }

      &[data-search-keyboard] .MuiAutocomplete-paper {
        --search-suggestions-gap: 0.75rem;

        display: flex;
        flex-direction: column;
        margin-top: var(--search-suggestions-gap);
        max-height: max(0px, calc(
          var(--search-viewport-height) - var(--search-drawer-height)
          - var(--search-suggestions-gap) - 0.5rem
        ));

        & > :last-child {
          display: flex;
          flex-direction: column;
          min-height: 0;
        }

        & .MuiAutocomplete-listbox {
          max-height: none;
          min-height: 0;
        }
      }
    }
  }

  & .MuiOutlinedInput-notchedOutline {
    border-color: ${alpha(theme.palette.primary.main, 0.18)};
  }
`,
);
