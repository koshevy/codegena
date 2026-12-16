import type { ReactNode } from 'react';

export interface ComparisonTabProps {
  children: ReactNode;
  label: string;
}

/**
 * Holds the content of one tab in `ComparisonTabs`, such as a source schema
 * or the output of one tool.
 */
export function ComparisonTab({ children }: ComparisonTabProps): ReactNode {
  return children;
}
