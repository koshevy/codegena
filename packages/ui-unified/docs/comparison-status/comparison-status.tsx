import {
  Ban,
  Bug,
  CircleCheck,
  CircleSlash,
  type LucideIcon,
} from 'lucide-react';
import type { ReactElement } from 'react';

import type {
  ComparisonStatusProps,
  ComparisonStatusValue,
} from './comparison-status.props';
import {
  comparisonStatusClasses,
  ComparisonStatusStyles,
} from './comparison-status.styles';

const statusIcons: Record<ComparisonStatusValue, LucideIcon> = {
  error: Bug,
  incompletely: CircleSlash,
  notSupported: Ban,
  supported: CircleCheck,
};

const statusLabels: Record<ComparisonStatusValue, string> = {
  error: 'Generation failed',
  incompletely: 'Incompletely supported',
  notSupported: 'Not supported',
  supported: 'Supported',
};

/**
 * Shows how far a tool supports a feature, as a colored icon with a text
 * alternative.
 */
export function ComparisonStatus({
  status,
  isTableVerdict,
}: ComparisonStatusProps): ReactElement {
  const Icon = statusIcons[status];
  const label = statusLabels[status];
  const renderedVerdict = isTableVerdict && <span>{label}</span>;

  return (
    <ComparisonStatusStyles
      aria-label={label}
      className={comparisonStatusClasses[status]}
      role="img"
      title={label}
    >
      <Icon
        aria-hidden
        size="1em"
      />
      {renderedVerdict}
    </ComparisonStatusStyles>
  );
}
