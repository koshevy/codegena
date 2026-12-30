import useDocsContext from '@docusaurus/core/lib/client/exports/useDocusaurusContext';
import type { PropSidebarBreadcrumbsItem } from '@docusaurus/plugin-content-docs';
import JsonLd from '@docusaurus/theme-classic/lib/theme/DocBreadcrumbs/StructuredData';
import { useAlternatePageUtils } from '@docusaurus/theme-common/internal';
import type { ReactElement } from 'react';

export function DocsBreadcrumbsStructuredData({
  breadcrumbs,
}: { breadcrumbs: PropSidebarBreadcrumbsItem[] }): ReactElement | null {
  const { i18n, siteConfig } = useDocsContext();
  const { createUrl } = useAlternatePageUtils();
  const docsRoot = siteConfig.baseUrl;
  const currentPage = breadcrumbs.at(-1);
  const isArticle = currentPage?.href && currentPage.href !== docsRoot;

  if (!isArticle) {
    return null;
  }

  const docsHome = { type: 'link', label: 'Docs', href: docsRoot } as const;
  const articlePath = createUrl({ locale: i18n.currentLocale, fullyQualified: false });
  const trail = [docsHome, { ...currentPage, href: articlePath }];

  return <JsonLd breadcrumbs={trail} />;
}
