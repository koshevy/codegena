import Tooltip from '@mui/material/Tooltip';
import type { LucideIcon } from 'lucide-react';
import type { ReactElement } from 'react';

import { PanelActionButtonStyles } from './panel-action-button.styles';

interface PanelIconActionProps {
  icon: LucideIcon;
  iconSize?: number;
  label: string;
  onClick: () => void;
}

export function PanelIconAction({
  icon: Icon,
  iconSize = 19,
  label,
  onClick,
}: PanelIconActionProps): ReactElement {
  return (
    <Tooltip title={label}>
      <PanelActionButtonStyles
        aria-label={label}
        onClick={onClick}
        size="small"
      >
        <Icon
          aria-hidden
          size={iconSize}
          strokeWidth="1.5px"
        />
      </PanelActionButtonStyles>
    </Tooltip>
  );
}
