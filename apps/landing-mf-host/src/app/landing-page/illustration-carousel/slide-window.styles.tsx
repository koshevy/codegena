import Box from '@mui/material/Box';
import { alpha, styled } from '@mui/material/styles';

export const slideWindowClasses = {
  window: 'SlideWindow__window',
  header: 'SlideWindow__header',
  slide: 'SlideWindow__slide',
  track: 'SlideWindow__track',
  viewport: 'SlideWindow__viewport',
} as const;

// language=postcss
export const SlideWindowStyles = styled(Box)(({ theme }) => `
  & { min-width: 0; }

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

  &[data-variant='code'] .${slideWindowClasses.viewport} {
    height: var(--landing-code-editor-height, min(54vh, 34rem));
  }

  @supports (height: round(down, 100%, 1px)) {
    @media (width > 700px) and (pointer: fine) {
      /* Keep the macOS editor's fractional clipping edge on a whole pixel. */
      &[data-variant='code'][data-mac='true'] .${slideWindowClasses.viewport} {
        --landing-code-scrollport-height: round(down, 100%, 1px);
      }
    }
  }

  .${slideWindowClasses.window} {
    background: ${theme.palette.background.paper};
    border: 1px solid ${theme.palette.divider};
    border-radius: ${theme.shape.borderRadius}px;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  &[data-variant='foldering'] .${slideWindowClasses.window} {
    height: min(55svh, 32rem);
  }

  &[data-variant='foldering'] .${slideWindowClasses.viewport} {
    flex: 1;
    min-height: 0;
    overflow: clip;
    position: relative;
    z-index: 1;
  }

  .${slideWindowClasses.slide}[data-kind='folder-tree'] {
    background: ${theme.palette.background.paper};
  }

  .${slideWindowClasses.header} {
    backdrop-filter: blur(4px);
    position: relative;
    z-index: 1;
  }
  @supports (-webkit-touch-callout: none) and (animation-timeline: view()) {
    @media (width <= 700px) and (hover: none) and (pointer: coarse) {
      &[data-variant='code']:not([data-drawer='true']) {
        /* Keep code behind Safari’s toolbar across both viewport sizes. */
        --landing-code-editor-height: calc(30svh + 100lvh - 100svh);
      }

      &[data-drawer='true'] .${slideWindowClasses.viewport} {
        flex: 1;
        height: auto;
        min-height: 0;
      }

      /* Let the final line scroll above the toolbar while the editor paints behind it. */
      &[data-drawer='true'] .${slideWindowClasses.viewport} pre[role='region'] > code {
        padding-bottom: var(--peel-toolbar-inset, 0px);
      }
    }
  }

  @media (max-width: 700px) {
    & { --landing-code-editor-height: 30svh; display: flex; flex-direction: column; }

    .${slideWindowClasses.window} {
      border-color: ${alpha(theme.palette.info.main, 0.38)};
      border-radius: 16px 16px 0 0;
      border-bottom: 0;
    }

    &[data-variant='code'] .${slideWindowClasses.viewport} {
      --code-editor-overlay-scrollbar-divider: none;
    }

    &:not([data-drawer='true']) .${slideWindowClasses.window}[data-kind='code'] {
      background: transparent;

      .${slideWindowClasses.header} {
        background: ${alpha(theme.palette.background.paper, 0.86)};
      }

      .${slideWindowClasses.viewport} {
        --code-editor-background: ${alpha(theme.palette.background.paper, 0.86)};
      }
    }

    &[data-variant='foldering'] .${slideWindowClasses.window} {
      height: 100%;
    }

    &[data-drawer='true'] {
      --landing-code-editor-height: calc(66.6667dvh - 3.5rem);
      height: 100%;
    }

    &[data-drawer='true'] .${slideWindowClasses.window} {
      background: ${alpha(theme.palette.background.paper, 0.78)};
      border: 0;
      height: 100%;
    }

    &[data-drawer='true'] .${slideWindowClasses.viewport} {
      backdrop-filter: blur(10px);
    }

    &[data-drawer='true'] .${slideWindowClasses.header} {
      background: ${alpha(theme.palette.background.paper, 0.5)};
      border: 1px solid ${alpha(theme.palette.info.main, 0.38)};
      border-radius: 16px 16px 0 0;
    }

    &[data-drawer='true'] {
      --code-editor-background: transparent;
    }
  }
`);

// language=postcss
export const SlidePreviewStyles = styled(Box)`
  @media (max-width: 700px) {

    &[data-variant='foldering'] {
      flex: 1;
      min-height: 0;
    }

    &[data-variant='foldering'] > div,
    &[data-variant='foldering']
    > div > [data-variant='foldering'] {
      height: 100%;
    }
  }
`;
