import type { ReactElement, ReactNode } from 'react';

export interface ComparisonTabProps {
  children: ReactNode;
  label: string;
}

/**
 * Holds the content of one tab in `ComparisonTabs`, such as a source schema
 * or the output of one tool.
 */
export function ComparisonTab({
  children,
  label,
}: ComparisonTabProps): ReactElement {
  return (
    <>
      <noscript>
        <h4>{label}</h4>
      </noscript>
      {children}
    </>
  );
}
