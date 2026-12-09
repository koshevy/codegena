import Chip from '@mui/material/Chip';
import Tooltip from '@mui/material/Tooltip';
import type { LucideIcon } from 'lucide-react';
import type { ReactElement } from 'react';

/**
 * A numeric label needs a status label that explains what is being counted.
 * The status label also supplies the tooltip.
 */
export type CountBadgeProps = { icon: LucideIcon } & (
  | { label: number; statusLabel: string }
  | { label: string; statusLabel?: string }
);

export function CountBadge({
  icon: Icon,
  label,
  statusLabel,
}: CountBadgeProps): ReactElement {
  const role = statusLabel ? 'status' : undefined;

  const renderedBadge = (
    <Chip
      aria-label={statusLabel}
      icon={(
        <Icon
          aria-hidden
          size={14}
        />
      )}
      label={label}
      role={role}
      size="small"
      variant="outlined"
    />
  );

  if (!statusLabel) {
    return renderedBadge;
  }

  return (
    <Tooltip title={statusLabel}>
      {renderedBadge}
    </Tooltip>
  );
}
