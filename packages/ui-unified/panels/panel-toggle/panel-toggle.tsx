import {
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
} from 'lucide-react';
import type { ReactElement } from 'react';

import { PanelIconAction } from '../panel-action-button';

export interface PanelToggleProps {
  isOpen: boolean;
  isVisible: boolean;
  onToggle: () => void;
  position: 'left' | 'right';
  title: string;
}

const panelIcons = {
  left: { closed: PanelLeftOpen, open: PanelLeftClose },
  right: { closed: PanelRightOpen, open: PanelRightClose },
};

export function PanelToggle({
  isOpen,
  isVisible,
  onToggle,
  position,
  title,
}: PanelToggleProps): ReactElement | null {
  if (!isVisible) {
    return null;
  }

  const label = `${isOpen ? 'Hide' : 'Show'} ${title}`;

  const Icon = isOpen
    ? panelIcons[position].open
    : panelIcons[position].closed;

  return (
    <PanelIconAction
      icon={Icon}
      label={label}
      onClick={onToggle}
    />
  );
}
