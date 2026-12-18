import type { DocsTab, DocsTabsProps } from '@codegena/ui-unified/docs';
import {
  Children,
  isValidElement,
  type ReactElement,
  type ReactNode,
  useMemo,
} from 'react';

import { ComparisonTab, type ComparisonTabProps } from './comparison-tab';
import { ComparisonTabsStyles } from './comparison-tabs.styles';

export interface ComparisonTabsProps {
  ariaLabel: string;
  children: ReactNode;
}

function isComparisonTab(child: ReactNode): child is ReactElement<ComparisonTabProps> {
  return isValidElement<ComparisonTabProps>(child) && child.type === ComparisonTab;
}

function mapComparisonTabToDocsTab(
  tab: ReactElement<ComparisonTabProps>,
  index: number,
): DocsTab {
  return {
    content: tab,
    label: tab.props.label,
    value: `tab-${index}`,
  };
}

function createComparisonTabs(children: ReactNode): DocsTabsProps['items'] | undefined {
  const [firstTab, ...otherTabs] = Children.toArray(children)
    .filter((child) => isComparisonTab(child))
    .map((tab, index) => mapComparisonTabToDocsTab(tab, index));

  return firstTab ? [firstTab, ...otherTabs] : undefined;
}

/**
 * Shows one schema and what each tool generates from it, one `ComparisonTab` per tab.
 */
export function ComparisonTabs({
  ariaLabel,
  children,
}: ComparisonTabsProps): ReactElement | null {
  const tabs = useMemo(() => createComparisonTabs(children), [children]);

  if (!tabs) {
    return null;
  }

  return (
    <ComparisonTabsStyles
      ariaLabel={ariaLabel}
      items={tabs}
      keepMounted={false}
    />
  );
}
