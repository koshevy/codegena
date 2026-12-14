import { WarningIcon } from '@codegena/ui-unified/icons';
import {
  CircleCheck,
  CircleX,
  Info,
  type LucideIcon,
  Rocket,
} from 'lucide-react';
import type { ReactElement } from 'react';

import type { DocsAlertSeverity } from './docs-alert-severity';

const iconsBySeverity: Record<DocsAlertSeverity, LucideIcon | typeof WarningIcon> = {
  error: CircleX,
  info: Info,
  secondary: Rocket,
  success: CircleCheck,
  warning: WarningIcon,
};

/**
 * Returns the icon a docs alert shows when the caller passes none.
 */
export function getDefaultIcon(severity: DocsAlertSeverity): ReactElement {
  const Icon = iconsBySeverity[severity];

  return (
    <Icon
      aria-hidden
      size="1em"
    />
  );
}
