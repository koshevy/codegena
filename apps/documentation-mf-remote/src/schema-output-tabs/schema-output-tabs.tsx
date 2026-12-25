import { DocsTabs } from '@codegena/ui-unified/docs';
import {
  Children,
  isValidElement,
  type ReactElement,
  type ReactNode,
} from 'react';

export interface SchemaOutputTabsProps {
  children: ReactNode;
  generatedLabel?: string;
  sourceLabel?: string;
}

/**
 * Shows a source schema and the code generated from it as two tabs.
 * Pass the two fenced code blocks as children, source first.
 */
export function SchemaOutputTabs({
  children,
  generatedLabel = 'Generated TypeScript',
  sourceLabel = 'Source JSON Schema',
}: SchemaOutputTabsProps): ReactElement {
  const [source, generated] = Children.toArray(children).filter(isValidElement);

  return (
    <DocsTabs
      ariaLabel={`${sourceLabel} and ${generatedLabel}`}
      items={[
        { content: source, label: sourceLabel, value: 'source' },
        { content: generated, label: generatedLabel, value: 'generated' },
      ]}
    />
  );
}
