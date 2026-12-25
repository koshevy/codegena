import Box from '@mui/material/Box';
import { alpha, styled } from '@mui/material/styles';

import { playgroundToolbarMinHeight } from '../appearance';

export const playgroundTopbarClasses = {
  actions: 'PlaygroundTopbar__actions',
} as const;

// language=postcss
export const PlaygroundTopbarStyles = styled(Box)(({ theme }) => `
  & {
    align-items: center;
    background: ${alpha(theme.palette.background.paper, 0.92)};
    box-shadow: ${theme.shadows[2]};
    display: flex;
    justify-content: space-between;
    min-height: ${playgroundToolbarMinHeight}px;
    padding: ${theme.spacing(1.1, 3)};
    z-index: 2;
  }

  .${playgroundTopbarClasses.actions} {
    align-items: center;
    display: flex;
    gap: ${theme.spacing(1.5)};
  }

  &[data-compact='true'] {
    display: grid;
    gap: 0.25rem;
    grid-template-columns: minmax(max-content, 1fr) auto minmax(max-content, 1fr);
    padding-inline-start: 0.75rem;
  }

  &[data-compact='true'] > .MuiToggleButtonGroup-root { justify-self: start; }

  &[data-compact='true'] > .${playgroundTopbarClasses.actions} {
    gap: 0.25rem;
    justify-self: end;
  }

  /* In embedded mode the navigation button is the final toolbar action. */
  .${playgroundTopbarClasses.actions} > button:last-child {
    anchor-name: --playground-menu-button;
  }
`);
