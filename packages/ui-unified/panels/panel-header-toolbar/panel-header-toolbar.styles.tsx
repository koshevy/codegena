import { alpha, css, styled } from '@mui/material/styles';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';

import { panelButtonSurface } from '../panel-button-surface';

// language=postcss
export const PanelHeaderToolbarItemStyles = styled(ToggleButton)(() => `
  & > span {
    align-content: center;
    align-items: center;
    display: flex;
  }
`);

// language=postcss
export const PanelHeaderToolbarStyles = styled(ToggleButtonGroup)(({ theme }) => css`
  & {
    background-color: ${alpha(theme.palette.divider, 0.85)};
    border: 0;
    border-radius: ${theme.shape.borderRadius + 2}px;
    gap: 2px;
    padding: 2px;

    > .MuiToggleButton-root {
      border: 0;
      ${panelButtonSurface({ theme })}
      background-color: transparent;
      height: 34px;
      margin: 0;
      padding: 0;
      width: 34px;
    }

    > .MuiToggleButton-root [role='img'] {
      color: inherit;
    }

    > .MuiToggleButton-root.Mui-selected,
    > .MuiToggleButton-root.Mui-selected:hover {
      background-color: ${theme.palette.background.paper};
      box-shadow: ${theme.shadows[2]};
      color: ${theme.palette.text.primary};
    }
  }
`);
