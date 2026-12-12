import type { ElementType, ReactNode } from 'react';

import type { SiteFooterLink } from './site-footer.config';

export interface SiteFooterProps {
  brand?: ReactNode;
  docsBasePath?: string;
  linkComponent?: ElementType;
  navigation?: readonly SiteFooterLink[];
  policies?: readonly SiteFooterLink[];
  trailing?: ReactNode;
}
