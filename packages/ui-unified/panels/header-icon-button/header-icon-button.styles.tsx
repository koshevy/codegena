import type { SerializedStyles } from '@emotion/react';
import IconButton from '@mui/material/IconButton';
import { css, styled, type Theme } from '@mui/material/styles';

import { panelButtonSurface } from '../panel-button-surface';

// language=postcss
const headerIconButton = ({ theme }: { theme: Theme }): SerializedStyles => css`
  & {
    align-items: center;
    display: inline-flex;
    height: 38px;
    justify-content: center;
    text-decoration: none;
    transition: background-color 150ms ease, transform 150ms ease;
    width: 38px;
  }

  &[aria-expanded='true'],
  &[aria-expanded='true']:hover {
    background-color: ${theme.palette.background.paper};
    box-shadow: ${theme.shadows[2]};
  }

  &:active {
    transform: scale(0.94);
  }

  & svg {
    height: 21px;
    width: 21px;
  }
`;

export const HeaderIconButtonStyles = styled(IconButton)(
  panelButtonSurface,
  headerIconButton,
);

export const HeaderIconLinkStyles = styled('a')(
  panelButtonSurface,
  headerIconButton,
);
