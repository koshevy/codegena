import type { SerializedStyles } from '@emotion/react';
import { alpha, css, type Theme } from '@mui/material/styles';

// language=postcss
export const panelButtonSurface = (
  { theme }: { theme: Theme },
): SerializedStyles => css`
  border-radius: ${theme.shape.borderRadius}px;
  color: ${theme.palette.text.primary};

  &:hover:not(.Mui-selected, .Mui-disabled, [aria-expanded='true']) {
    background-color: transparent;
    box-shadow: none;

    @media (hover: hover) {
      background-color: ${alpha(theme.palette.background.paper, 0.7)};
    }
  }

  &.Mui-focusVisible,
  &:focus-visible {
    outline: 2px solid ${theme.palette.secondary.main};
    outline-offset: 2px;
  }
`;
