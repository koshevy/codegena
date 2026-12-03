import Box from '@mui/material/Box';
import { styled } from '@mui/material/styles';

import { getPlaygroundNavigationBackground } from '../appearance';

export const playgroundClasses = {
  root: 'Playground__root',
  body: 'Playground__body',
  mobileBody: 'Playground__mobileBody',
  source: 'Playground__source',
  sourceHidden: 'Playground__sourceHidden',
  generated: 'Playground__generated',
  details: 'Playground__details',
  detailsHidden: 'Playground__detailsHidden',
  separator: 'Playground__separator',
};

// language=postcss
export const PlaygroundStyles = styled(Box)(({ theme }) => `
  & {
    background: ${theme.palette.background.default};
    color: ${theme.palette.text.primary};
    display: flex;
    flex-direction: column;
    height: 100vh;
    min-height: 540px;
    overflow: hidden;
    position: relative;
    width: 100%;
    user-select: none;
  }

  & .${playgroundClasses.body} {
    flex: 1;
    min-height: 0;
  }

  & .${playgroundClasses.source},
  & .${playgroundClasses.generated},
  & .${playgroundClasses.details} {
    background: ${theme.palette.background.paper};
    display: flex;
    flex-direction: column;
    height: 100%;
    min-height: 0;
    min-width: 0;
  }

  & .${playgroundClasses.source}.${playgroundClasses.sourceHidden},
  & .${playgroundClasses.details}.${playgroundClasses.detailsHidden} {
    visibility: hidden;
  }

  & .${playgroundClasses.generated} {
    position: relative;
    background: ${getPlaygroundNavigationBackground(theme)};
  }

  @media (width <= 700px) {
    & {
      height: 100dvh;
      min-height: 0;
    }

    & > .${playgroundClasses.mobileBody} {
      display: grid;
      flex: 1;
      grid-template: minmax(0, 1fr) / minmax(0, 1fr);
      min-height: 0;
    }

    & > .${playgroundClasses.mobileBody} > * {
      grid-area: 1 / 1;
    }

    & > .${playgroundClasses.mobileBody} > [inert] {
      opacity: 0;
      visibility: hidden;
    }

    & > .${playgroundClasses.mobileBody} > :is(
      .${playgroundClasses.source}, .${playgroundClasses.details}
    ) > [role='group'] {
      gap: 0.5rem;
      padding-inline: 0.75rem;
    }

    & > .${playgroundClasses.mobileBody} .PanelHeader__actions {
      gap: 0.5rem;
    }
  }

  & .${playgroundClasses.body}
    .${playgroundClasses.source}:not(.${playgroundClasses.sourceHidden}) {
    border-right: 1px solid ${theme.palette.divider};
  }

  & .${playgroundClasses.body}
    .${playgroundClasses.details}:not(.${playgroundClasses.detailsHidden}) {
    border-left: 1px solid ${theme.palette.divider};
  }

  & .${playgroundClasses.separator} {
    background: ${theme.palette.background.paper};
    flex: 0 0 2px;
    position: relative;
    transition: background 150ms ease;
  }

  & .${playgroundClasses.separator}::before {
    content: '';
    inset: 0 -1px;
    position: absolute;
  }

  & .${playgroundClasses.separator}:hover,
  & .${playgroundClasses.separator}[data-separator='active'],
  & .${playgroundClasses.separator}[data-separator='focus'] {
    &::before {
      background: ${theme.palette.primary.light};
      z-index: 3;
    }
  }
`);
