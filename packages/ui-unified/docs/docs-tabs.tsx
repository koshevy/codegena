import Tab from '@mui/material/Tab';
import {
  type ReactElement,
  type ReactNode,
  type SyntheticEvent,
  useCallback,
  useId,
  useState,
} from 'react';

import { DocsTabPanelStyles, DocsTabsStyles } from './docs-tabs.styles';

export interface DocsTab {
  content: ReactNode;
  label: string;
  value: string;
}

export interface DocsTabsProps {
  ariaLabel: string;
  className?: string;
  items: readonly [DocsTab, ...DocsTab[]];
  /**
   * Keep the contents of inactive panels mounted.
   */
  keepMounted?: boolean;
}

export function DocsTabs({
  ariaLabel,
  className,
  items,
  keepMounted = true,
}: DocsTabsProps): ReactElement {
  const id = useId();
  const [requestedValue, setRequestedValue] = useState(items[0].value);
  const selectedItem = items.find(({ value }) => value === requestedValue) ?? items[0];

  const handleChange = useCallback((event: SyntheticEvent, value: string): void => {
    // Unlike MUI's own scrolling, this keeps the tab clear of the arrows over the row.
    event.currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    setRequestedValue(value);
  }, []);

  return (
    <div className={className}>
      <DocsTabsStyles
        aria-label={ariaLabel}
        onChange={handleChange}
        selectionFollowsFocus
        value={selectedItem.value}
        variant="scrollable"
      >
        {items.map(({ label, value }) => (
          <Tab
            aria-controls={`${id}-panel-${value}`}
            id={`${id}-tab-${value}`}
            key={value}
            label={label}
            value={value}
          />
        ))}
      </DocsTabsStyles>
      {items.map(({ content, value }) => {
        const isHidden = selectedItem.value !== value;
        const hasMountedContent = keepMounted || !isHidden;
        const renderedContent = hasMountedContent ? content : null;

        return (
          <DocsTabPanelStyles
            aria-labelledby={`${id}-tab-${value}`}
            hidden={isHidden}
            id={`${id}-panel-${value}`}
            key={value}
            role="tabpanel"
            tabIndex={0}
          >
            {renderedContent}
          </DocsTabPanelStyles>
        );
      })}
    </div>
  );
}
