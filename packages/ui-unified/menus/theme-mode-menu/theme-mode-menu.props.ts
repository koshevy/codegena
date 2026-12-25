import type { ThemeMode } from '@codegena/ui-theme';

export type { ThemeMode };

export interface ThemeModeMenuProps {
  anchor: HTMLElement | null;
  mode: ThemeMode;
  onChange: (mode: ThemeMode) => void;
  onClose: () => void;
}
