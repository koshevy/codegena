import { CodegenaWordmark, SiteFooter } from '@codegena/ui-unified/branding';
import type { ReactElement } from 'react';

import { HostLink } from '../../navigation';
import { SectionProgress } from '../section-indicator';

export function Footer(): ReactElement {
  const renderedProgress = (
    <SectionProgress
      current={8}
      hasScrollCue
    />
  );

  const renderedBrand = (
    <HostLink
      aria-label="Codegena home"
      href="/"
    >
      <CodegenaWordmark />
    </HostLink>
  );

  return (
    <SiteFooter
      brand={renderedBrand}
      linkComponent={HostLink}
      trailing={renderedProgress}
    />
  );
}
