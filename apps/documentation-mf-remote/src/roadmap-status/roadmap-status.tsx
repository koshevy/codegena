import type { ChipProps } from '@mui/material/Chip';
import type { ReactElement } from 'react';

import { RoadmapStatusStyles } from './roadmap-status.styles';

const statusColors = {
  'Ready': 'success',
  'Soon': 'secondary',
  'Under consideration': 'warning',
  'Probably never': 'error',
} satisfies Record<string, ChipProps['color']>;

export type RoadmapStatusValue = keyof typeof statusColors;

export interface RoadmapStatusProps {
  status: RoadmapStatusValue;
}

export function isRoadmapStatus(value: unknown): value is RoadmapStatusValue {
  return typeof value === 'string' && Object.hasOwn(statusColors, value);
}

/**
 * Whether a status marks something that isn't available yet.
 */
export function isPlannedStatus(value: unknown): boolean {
  return typeof value === 'string' && value !== 'Ready';
}

/**
 * Shows how likely a planned plugin or tool is to appear.
 */
export function RoadmapStatus({ status }: RoadmapStatusProps): ReactElement {
  return (
    <RoadmapStatusStyles
      color={statusColors[status]}
      component="span"
      label={status}
      size="small"
      variant="filled"
    />
  );
}
