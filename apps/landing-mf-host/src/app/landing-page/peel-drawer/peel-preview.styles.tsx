import Box from '@mui/material/Box';
import { alpha, styled } from '@mui/material/styles';

export const peelPreviewClasses = {
  actions: 'PeelPreview__actions',
  anchor: 'PeelPreview__anchor',
  header: 'PeelPreview__header',
  host: 'PeelPreview__host',
  mobile: 'PeelPreview--mobile',
  surface: 'PeelPreview__surface',
  window: 'PeelPreview__window',
} as const;

// language=postcss
export const PeelPreviewStyles = styled(Box)<{
  ownerState: { scrollportSelector: string };
}>(({ ownerState: { scrollportSelector }, theme }) => {
  const isDark = theme.palette.mode === 'dark';
  const headerStart = alpha(theme.palette.primary.main, isDark ? 0.2 : 0.12);
  const headerEnd = alpha(theme.palette.secondary.main, isDark ? 0.14 : 0.1);

  return `
    &.${peelPreviewClasses.surface} {
      min-width: 0;
    }

    .${peelPreviewClasses.window} {
      background: ${theme.palette.background.paper};
      border: 1px solid ${theme.palette.divider};
      border-radius: ${theme.shape.borderRadius}px;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }

    .${peelPreviewClasses.actions} {
      display: contents;
    }

    .${peelPreviewClasses.header} {
      backdrop-filter: blur(4px);
      position: relative;
      z-index: 1;
    }

    &.${peelPreviewClasses.mobile}.${peelPreviewClasses.host} {
      margin-inline: calc(0px - var(--landing-illustration-inline-padding, 0px));

      > .${peelPreviewClasses.anchor} {
        display: block;
        height: 0;
      }
    }

    &.${peelPreviewClasses.mobile} {
      .${peelPreviewClasses.window} {
        border: 1px solid ${alpha(theme.palette.info.main, isDark ? 0.38 : 0.26)};
        border-bottom: 0;
        border-radius: 16px 16px 0 0;
      }

      .${peelPreviewClasses.header} {
        backdrop-filter: none;
        background: linear-gradient(105deg, ${headerStart}, ${headerEnd}),
          ${alpha(theme.palette.background.paper, 0.96)};
        border: 0;
      }

      .${peelPreviewClasses.actions} {
        display: block;
        position: relative;
      }

      .${peelPreviewClasses.header} button.MuiButtonBase-root[aria-expanded] {
        position: static;
        touch-action: manipulation;
        -webkit-tap-highlight-color: transparent;

        &::after {
          content: '';
          inset: 0;
          position: absolute;
        }

        &:is(:hover, :active) {
          color: ${theme.palette.text.primary};
        }
      }

      [data-peel-preview='true'] {
        cursor: pointer;
        -webkit-tap-highlight-color: transparent;
        -webkit-user-select: none;
        user-select: none;
      }

      /* Keep pans on the native scrollport while shielding its controls. */
      [data-peel-preview='true'] :is(${scrollportSelector}) {
        position: relative;

        * {
          pointer-events: none;
        }

        &::after {
          content: '';
          inset: 0;
          position: absolute;
          z-index: 1;
        }
      }

      &[data-drawer='true'],
      &[data-drawer='true'] .${peelPreviewClasses.window} {
        height: 100%;
      }

      &:not([data-drawer='true']) .${peelPreviewClasses.window} {
        box-shadow: var(--landing-peel-preview-shadow, none);
        transform-origin: center bottom;

        &:has(
          [data-peel-preview='true']:active,
          button[aria-expanded='false']:active
        ) {
          scale: 0.98;
        }
      }

      @media (prefers-reduced-motion: no-preference) {
        .${peelPreviewClasses.window} {
          transition: box-shadow 220ms ease-out;
        }
      }
    }
  `;
});
