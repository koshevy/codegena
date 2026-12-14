export interface SiteFooterLink {
  href: string;
  label: string;
}

export type SiteFooterItemData = SiteFooterLink | { href?: never; label: string };

export interface SiteFooterColumnData {
  label: string;
  links: readonly SiteFooterItemData[];
}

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
      { label: 'Personal data privacy', href: '/quality/personal-data-privacy' },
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
      { label: 'For investors and sponsors', href: '/for-investors-and-sponsors' },
    ],
  },
  {
    label: 'Links',
    links: [
      { label: 'X (Twitter)' },
      { label: 'LinkedIn' },
      { label: 'GitHub', href: 'https://github.com/koshevy/codegena' },
    ],
  },
];
