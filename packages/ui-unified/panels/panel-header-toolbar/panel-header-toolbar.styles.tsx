import { alpha, styled } from '@mui/material/styles';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';

// language=postcss
export const PanelHeaderToolbarItemStyles = styled(ToggleButton)(() => `
  & > span {
    align-content: center;
    align-items: center;
    display: flex;
  }
`);

// language=postcss
export const PanelHeaderToolbarStyles = styled(ToggleButtonGroup)(({ theme }) => `
  & {
    border: 1px solid ${theme.palette.divider};
    gap: 2px;
    padding: 2px;

    > .MuiToggleButton-root {
      border: 0;
      border-radius: 4px;
      color: ${theme.palette.text.primary};
      height: 34px;
      margin: 0;
      padding: 0;
      width: 34px;
    }

    > .MuiToggleButton-root [role='img'] {
      color: inherit;
    }

    > .MuiToggleButton-root:hover,
    > .MuiToggleButton-root.Mui-selected,
    > .MuiToggleButton-root.Mui-selected:hover {
      background: ${alpha(theme.palette.text.primary, 0.1)};
      color: ${theme.palette.text.primary};
    }
  }
`);
