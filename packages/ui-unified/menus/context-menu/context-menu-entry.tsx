import Box from '@mui/material/Box';
import { type MouseEvent, type ReactElement, useCallback } from 'react';

import {
  contextMenuEntryClasses,
  ContextMenuEntryStyles,
} from './context-menu-entry.styles';
import type { ContextMenuItem } from './context-menu.props';

type ContextMenuEntryProps = ContextMenuItem & {
  autoFocus?: boolean;
  onClose: () => void;
  tabIndex?: number;
};

export function ContextMenuEntry({
  autoFocus,
  disabled,
  icon,
  label,
  onClose,
  onSelect,
  selected,
  tabIndex,
  type,
}: ContextMenuEntryProps): ReactElement {
  const isChoice = type === 'choice';
  const ariaChecked = isChoice ? selected : undefined;
  const role = isChoice ? 'menuitemradio' : undefined;

  const handleSelect = useCallback((event: MouseEvent<HTMLElement>): void => {
    onClose();
    onSelect(event);
  }, [
    onClose,
    onSelect,
  ]);

  return (
    <ContextMenuEntryStyles
      aria-checked={ariaChecked}
      autoFocus={autoFocus}
      disabled={disabled}
      onClick={handleSelect}
      role={role}
      selected={selected}
      tabIndex={tabIndex}
    >
      <Box
        className={contextMenuEntryClasses.icon}
        component="span"
      >
        {icon}
      </Box>
      {label}
    </ContextMenuEntryStyles>
  );
}
