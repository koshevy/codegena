import Box from '@mui/material/Box';
import { styled } from '@mui/material/styles';

import { PeelPreview, peelPreviewClasses } from '../peel-drawer';

export const terminalImitatorClasses = {
  caption: 'TerminalImitator__caption',
  content: 'TerminalImitator__content',
  header: 'TerminalImitator__header',
  mobile: 'TerminalImitator--mobile',
  viewport: 'TerminalImitator__scrollHost',
  window: 'TerminalImitator__window',
} as const;

// language=postcss
export const TerminalImitatorStyles = styled(Box)`
  & {
    min-width: 0;
  }

  .${terminalImitatorClasses.caption} {
    margin: 1.5rem 0 0;
  }

  &.${terminalImitatorClasses.mobile} {
    display: flex;
    flex-direction: column-reverse;

    .${terminalImitatorClasses.caption} {
      margin: 0 0 1rem;
    }
  }
`;

// language=postcss
export const TerminalPreviewStyles = styled(PeelPreview)(({ theme }) => `
  .${terminalImitatorClasses.window} {
    color: ${theme.palette.text.primary};
    height: min(55svh, 32rem);
  }

  .${terminalImitatorClasses.header} {
    border-bottom: 1px solid ${theme.palette.divider};
  }

  .${terminalImitatorClasses.viewport} {
    flex: 1;
    height: auto;
  }

  .${terminalImitatorClasses.content} {
    background: ${theme.palette.background.paper};
    font-family: 'Ubuntu Mono', Menlo, monospace;
    font-size: clamp(0.72rem, 0.95vw, 0.82rem);
    height: 100%;
    line-height: 1.2;
    min-height: 0;
    overscroll-behavior: contain;
    overflow: auto;
  }

  &.${peelPreviewClasses.mobile} {
    .${terminalImitatorClasses.window} {
      height: calc(25svh + var(--landing-peel-bottom-bleed, 0px));
    }

    .${terminalImitatorClasses.content} {
      font-size: 0.65rem;
    }
  }
`);
