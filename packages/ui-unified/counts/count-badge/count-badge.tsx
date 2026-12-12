import Chip from '@mui/material/Chip';
import Tooltip from '@mui/material/Tooltip';
import type { LucideIcon } from 'lucide-react';
import type { MouseEventHandler, ReactElement } from 'react';

/**
 * A numeric label needs a status label that explains what is being counted.
 * The status label supplies the tooltip unless a separate title is given.
 */
export type CountBadgeProps = {
  ariaExpanded?: boolean;
  ariaHasPopup?: 'menu';
  icon: LucideIcon;
  onClick?: MouseEventHandler<HTMLElement>;
  tooltipTitle?: string;
} & (
  | { label: number; statusLabel: string }
  | { label: string; statusLabel?: string }
);

export function CountBadge({
  ariaExpanded,
  ariaHasPopup,
  icon: Icon,
  label,
  onClick,
  statusLabel,
  tooltipTitle = statusLabel,
}: CountBadgeProps): ReactElement {
  const isStatus = !!statusLabel && !onClick;

  const renderedBadge = (
    <Chip
      aria-expanded={ariaExpanded}
      aria-haspopup={ariaHasPopup}
      aria-label={statusLabel}
      component={onClick ? 'button' : 'div'}
      icon={(
        <Icon
          aria-hidden
          size={14}
        />
      )}
      label={label}
      onClick={onClick}
      role={isStatus ? 'status' : undefined}
      size="small"
      variant="outlined"
    />
  );

  if (!tooltipTitle) {
    return renderedBadge;
  }

  return (
    <Tooltip
      describeChild={!!onClick}
      title={tooltipTitle}
    >
      {renderedBadge}
    </Tooltip>
  );
}
