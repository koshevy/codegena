import { styled } from '@mui/material/styles';

import { PeelPreview, peelPreviewClasses } from '../peel-drawer';

export const slideWindowClasses = {
  code: 'SlideWindow--code',
  foldering: 'SlideWindow--foldering',
  header: 'SlideWindow__header',
  mac: 'SlideWindow--mac',
  slide: 'SlideWindow__slide',
  track: 'SlideWindow__track',
  viewport: 'SlideWindow__viewport',
  window: 'SlideWindow__window',
} as const;

// language=postcss
export const SlideWindowStyles = styled(PeelPreview)(({ theme }) => `
  .${slideWindowClasses.viewport} {
    overflow: hidden;
  }

  .${slideWindowClasses.track} {
    display: flex;
    flex-direction: column;
    height: 100%;
    touch-action: pan-y pinch-zoom;
  }

  .${slideWindowClasses.slide} {
    flex: 0 0 100%;
    min-height: 0;
    min-width: 0;
  }

  &.${slideWindowClasses.code} .${slideWindowClasses.viewport} {
    height: var(--landing-code-editor-height, min(54vh, 34rem));
  }

  @supports (height: round(down, 100%, 1px)) {
    @media (width > 700px) and (pointer: fine) {
      /* Keep the macOS editor's fractional clipping edge on a whole pixel. */
      &.${slideWindowClasses.code}.${slideWindowClasses.mac}
      .${slideWindowClasses.viewport} {
        --landing-code-scrollport-height: round(down, 100%, 1px);
      }
    }
  }

  &.${slideWindowClasses.foldering} .${slideWindowClasses.window} {
    height: min(55svh, 32rem);
  }

  &.${slideWindowClasses.foldering} .${slideWindowClasses.viewport} {
    flex: 1;
    min-height: 0;
    overflow: clip;
    position: relative;
    z-index: 1;
  }

  .${slideWindowClasses.slide}[data-kind='folder-tree'] {
    background: ${theme.palette.background.paper};
  }

  &.${peelPreviewClasses.mobile} {
    &.${peelPreviewClasses.host}.${slideWindowClasses.foldering} {
      flex: 1;
      min-height: 0;

      > div,
      > div > .${peelPreviewClasses.surface} {
        height: 100%;
      }
    }

    &.${peelPreviewClasses.surface} {
      --landing-code-editor-height: 30svh;

      display: flex;
      flex-direction: column;

      .${slideWindowClasses.viewport} {
        --code-editor-padding-block-start: 0px;
      }

      &.${slideWindowClasses.code} .${slideWindowClasses.viewport} {
        --code-editor-overlay-scrollbar-divider: none;
      }

      &.${slideWindowClasses.foldering} .${slideWindowClasses.window} {
        height: 100%;
      }

      &[data-drawer='true'] {
        --landing-code-editor-height: calc(66.6667dvh - 3.5rem);

        .${slideWindowClasses.viewport} {
          flex: 1;
          height: auto;
          min-height: 0;
        }
      }

      @supports (-webkit-touch-callout: none) and (animation-timeline: view()) {
        @media (hover: none) and (pointer: coarse) {
          &.${slideWindowClasses.code}:not([data-drawer='true']) {
            /* Keep code behind Safari’s toolbar across both viewport sizes. */
            --landing-code-editor-height: calc(30svh + 100lvh - 100svh);
          }

          &[data-drawer='true'] .${slideWindowClasses.viewport}
          pre[role='region'] > code {
            padding-bottom: var(--peel-toolbar-inset, 0);
          }
        }
      }

      @supports not ((-webkit-touch-callout: none) and (animation-timeline: view())) {
        .${slideWindowClasses.viewport} {
          --code-editor-padding-block-end: 0px;
        }

        &[data-drawer='true'] .${slideWindowClasses.viewport} pre[role='region'] {
          scrollbar-width: none;
        }
      }
    }
  }
`);
