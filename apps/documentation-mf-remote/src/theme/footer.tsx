import { CodegenaWordmark, SiteFooter } from '@codegena/ui-unified/branding';
import Link from '@docusaurus/core/lib/client/exports/Link';
import MuiLink from '@mui/material/Link';
import type { ReactElement } from 'react';

import { useHostLink } from '../navigation';

const navigation = [
  { href: '/roadmap-and-status', label: 'Roadmap and status' },
  { href: '/guide/get-started', label: 'Get started' },
  { href: '/overview/core-features', label: 'Core features' },
  { href: '/guide/extend-and-contributing/create-own-plugin', label: 'Extend' },
  { href: '/guide/extend-and-contributing/contribute', label: 'Contribute' },
  { href: '/overview/faq', label: 'FAQ' },
  { href: '/blog', label: 'Blog' },
  { href: '/about', label: 'About' },
  { href: '/contacts', label: 'Contacts' },
];

const policies = [
  { href: '/quality/security', label: 'Security' },
  { href: '/quality/personal-data-privacy', label: 'Personal data privacy' },
];

export default function Footer(): ReactElement {
  const handleHomeClick = useHostLink('/');

  const renderedBrand = (
    <MuiLink
      aria-label="Codegena home"
      href="/"
      onClick={handleHomeClick}
    >
      <CodegenaWordmark />
    </MuiLink>
  );

  return (
    <SiteFooter
      brand={renderedBrand}
      linkComponent={Link}
      navigation={navigation}
      policies={policies}
    />
  );
}
