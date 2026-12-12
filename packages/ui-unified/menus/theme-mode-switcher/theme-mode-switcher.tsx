import Tooltip from '@mui/material/Tooltip';
import type { ReactElement } from 'react';

import { ThemeModeSwitcherStyles } from './theme-mode-switcher.styles';
import { useMenuAnchor } from '../context-menu';
import {
  type ThemeMode,
  ThemeModeMenu,
  ThemeModeMenuIcon,
} from '../theme-mode-menu';

interface ThemeModeSwitcherProps {
  mode: ThemeMode;
  onChange: (mode: ThemeMode) => void;
}

const themeLabels = { dark: 'Dark', light: 'Light', system: 'System' } as const;

export function ThemeModeSwitcher({
  mode,
  onChange,
}: ThemeModeSwitcherProps): ReactElement {
  const {
    anchor,
    handleClose,
    handleOpen,
  } = useMenuAnchor();

  const label = `Theme: ${themeLabels[mode]}`;

  const renderedButton = (
    <ThemeModeSwitcherStyles
      aria-expanded={!!anchor}
      aria-haspopup="menu"
      aria-label={label}
      onClick={handleOpen}
    >
      <ThemeModeMenuIcon />
    </ThemeModeSwitcherStyles>
  );

  return (
    <>
      <Tooltip title={label}>{renderedButton}</Tooltip>
      <ThemeModeMenu
        anchor={anchor}
        mode={mode}
        onChange={onChange}
        onClose={handleClose}
      />
    </>
  );
}
