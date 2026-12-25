import corePackage from '@codegena/oas3-core/package.json';

export interface SiteFooterLink {
  href: string;
  label: string;
}

export interface SiteFooterColumnData {
  label: string;
  links: readonly SiteFooterLink[];
}

export const corePackageVersion = corePackage.version;
export const privacyPolicyPath = '/quality/personal-data-privacy';
export const xHref = 'https://x.com/koshevy';
export const linkedInHref = 'https://www.linkedin.com/in/koshevy/';
export const repositoryHref = 'https://github.com/koshevy/codegena';

export const siteFooterColumns: readonly SiteFooterColumnData[] = [
  {
    label: 'Overview',
    links: [
      { label: 'Why Codegena?', href: '/overview/why' },
      { label: 'Core features', href: '/core-features/overview' },
      { label: 'Promising areas', href: '/overview/promising-areas' },
      { label: 'Roadmap and status', href: '/roadmap-and-status' },
    ],
  },
  {
    label: 'Resources',
    links: [
      { label: 'Get started', href: '/guide/get-started' },
      { label: 'Full documentation', href: '/' },
      { label: 'Contribute', href: '/guide/extend-and-contributing/contribute' },
    ],
  },
  {
    label: 'Quality',
    links: [
      { label: 'Security', href: '/quality/security' },
      { label: 'Personal data privacy', href: privacyPolicyPath },
      { label: 'Testing and QA', href: '/quality/testing-and-quality-assurance' },
      { label: 'Terms of use', href: '/quality/terms-of-use' },
    ],
  },
  {
    label: 'Project info',
    links: [
      { label: 'About', href: '/about' },
      { label: 'Contacts', href: '/contacts' },
      { label: 'Blog', href: '/blog' },
      { label: 'For sponsors and investors', href: '/for-investors-and-sponsors' },
    ],
  },
  {
    label: 'Links',
    links: [
      { label: 'X (Twitter)', href: xHref },
      { label: 'LinkedIn', href: linkedInHref },
      { label: 'GitHub', href: repositoryHref },
    ],
  },
];
