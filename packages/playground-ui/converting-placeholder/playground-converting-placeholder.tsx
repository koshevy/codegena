import { CodegenaPreloader } from '@codegena/ui-unified/branding';
import type { ReactElement } from 'react';

import { PlaygroundConversionMessages } from './playground-conversion-messages';
import { PlaygroundConvertingPlaceholderStyles }
  from './playground-converting-placeholder.styles';

export function PlaygroundConvertingPlaceholder(): ReactElement {
  return (
    <PlaygroundConvertingPlaceholderStyles
      aria-label="Specification is converting"
      role="status"
    >
      <CodegenaPreloader />
      <PlaygroundConversionMessages />
    </PlaygroundConvertingPlaceholderStyles>
  );
}
