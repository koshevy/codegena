import Box from '@mui/material/Box';
import { styled } from '@mui/material/styles';
import { Group } from 'react-resizable-panels';

import { getPlaygroundNavigationBackground } from '../appearance';

export const playgroundPanelClasses = {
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
export const PlaygroundDesktopPanels = styled(Group)(({ theme }) => `
  & {
    flex: 1;
    min-height: 0;
  }

  &.${playgroundPanelClasses.body}
    .${playgroundPanelClasses.source}:not(.${playgroundPanelClasses.sourceHidden}) {
    border-right: 1px solid ${theme.palette.divider};
  }

  &.${playgroundPanelClasses.body}
    .${playgroundPanelClasses.details}:not(.${playgroundPanelClasses.detailsHidden}) {
    border-left: 1px solid ${theme.palette.divider};
  }

  & .${playgroundPanelClasses.separator} {
    background: ${theme.palette.background.paper};
    flex: 0 0 2px;
    position: relative;
    transition: background 150ms ease;
  }

  & .${playgroundPanelClasses.separator}::before {
    content: '';
    inset: 0 -1px;
    position: absolute;
  }

  & .${playgroundPanelClasses.separator}:hover,
  & .${playgroundPanelClasses.separator}[data-separator='active'],
  & .${playgroundPanelClasses.separator}[data-separator='focus'] {
    &::before {
      background: ${theme.palette.primary.light};
      z-index: 3;
    }
  }
`);

// language=postcss
export const PlaygroundMobilePanels = styled(Box)`
  @media (width <= 700px) {
    &.${playgroundPanelClasses.mobileBody} {
      display: grid;
      flex: 1;
      grid-template: minmax(0, 1fr) / minmax(0, 1fr);
      min-height: 0;
    }

    &.${playgroundPanelClasses.mobileBody} > * {
      grid-area: 1 / 1;
    }

    &.${playgroundPanelClasses.mobileBody} > [inert] {
      opacity: 0;
      visibility: hidden;
    }

    &.${playgroundPanelClasses.mobileBody} > :is(
      .${playgroundPanelClasses.source}, .${playgroundPanelClasses.details}
    ) > [role='group'] {
      gap: 0.5rem;
      padding-inline: 0.75rem;
    }

    &.${playgroundPanelClasses.mobileBody} .PanelHeader__actions {
      gap: 0.5rem;
    }
  }
`;

// language=postcss
export const PlaygroundPanelSurface = styled(Box)(({ theme }) => `
  &:is(
    .${playgroundPanelClasses.source},
    .${playgroundPanelClasses.generated},
    .${playgroundPanelClasses.details}
  ) {
    background: ${theme.palette.background.paper};
    display: flex;
    flex-direction: column;
    height: 100%;
    min-height: 0;
    min-width: 0;
  }

  &.${playgroundPanelClasses.source}.${playgroundPanelClasses.sourceHidden},
  &.${playgroundPanelClasses.details}.${playgroundPanelClasses.detailsHidden} {
    visibility: hidden;
  }

  &.${playgroundPanelClasses.generated} {
    position: relative;
    background: ${getPlaygroundNavigationBackground(theme)};
  }
`);
