import { fontFamilies } from '@codegena/ui-theme';
import { createScrollbarColors } from '@codegena/ui-unified/scrolling';
import Box from '@mui/material/Box';
import { alpha, styled } from '@mui/material/styles';
import { ChevronUp } from 'lucide-static';

import { getDocumentationBlogCss } from './documentation-blog.styles';
import { getDocumentationContentsCss } from './documentation-contents.styles';
import { getDocumentationNavbarCss } from './documentation-navbar.styles';
import { getDocumentationTableCss } from './documentation-table.styles';
import { externalLinkCss } from './external-link.styles';

// language=postcss
export const DocumentationThemeStyles = styled(Box)(({ theme }) => {
  const scrollbar = createScrollbarColors(theme);

  return `
  & {
    --documentation-article-font-size: 0.9375rem;
    --documentation-max-width: 1376px;
    --documentation-sidebar-icon-gap: 0.6rem;
    --documentation-sidebar-icon-size: 1rem;
    --ifm-color-primary: ${theme.palette.info.dark};
    --ifm-breadcrumb-color-active: var(--ifm-font-color-base);
    --ifm-link-color: ${theme.palette.info.dark};
    --ifm-menu-color-active: ${theme.palette.info.dark};
    --ifm-background-color: ${theme.palette.background.default};
    --ifm-background-surface-color: ${theme.palette.background.paper};
    --ifm-font-color-base: ${theme.palette.text.primary};
    --ifm-font-color-secondary: ${theme.palette.text.secondary};
    --ifm-font-family-base: ${theme.typography.fontFamily};
    --ifm-font-family-monospace: ${fontFamilies.mono};
    --ifm-heading-font-family: ${fontFamilies.display};
    --ifm-navbar-background-color: ${theme.palette.background.paper};
    --ifm-navbar-height: 76px;
    --ifm-menu-color: ${theme.palette.text.primary};
    --ifm-toc-border-color: ${theme.palette.divider};
    --ifm-code-background: ${theme.palette.background.paper};

    background:
      radial-gradient(
        ellipse 64% clamp(16rem, 36vw, 34rem) at center top,
        ${alpha(theme.palette.secondary.main, 0.11)} 22%,
        ${alpha(theme.palette.info.main, 0.08)} 48%,
        ${alpha(theme.palette.primary.main, 0.05)} 74%,
        transparent
      ),
      ${theme.palette.background.default};
    color: ${theme.palette.text.primary};
    display: flex;
    flex-direction: column;
    font-family: ${theme.typography.fontFamily};
    font-size: ${theme.typography.body1.fontSize};
    min-height: 100vh;
  }

  & :is(
    .theme-doc-markdown > header > h1,
    .theme-doc-markdown > h1,
    main > h1,
    main > article > header > h1
  ) {
    font-size: 2.5rem;
    font-weight: ${theme.typography.fontWeightRegular};
    line-height: 1.25;
  }

  & :is(
    .theme-doc-markdown > h2,
    main > article > header > h2,
    main > article > .markdown > h2
  ) {
    font-size: 2rem;
    font-weight: ${theme.typography.fontWeightRegular};
    line-height: 1.25;
  }

  & main a {
    color: ${theme.palette.info.dark};
  }

  /* Legacy section links sit immediately before their sticky-header-aware headings. */
  & .theme-doc-markdown > a[id]:not([href]) {
    scroll-margin-top: var(--ifm-navbar-height);
  }

  & .theme-doc-markdown,
  .plugin-blog & article > .markdown {
    --documentation-heading-spacing-scale: 1.3225;
    --ifm-h1-vertical-rhythm-bottom:
      calc(1.25 * var(--documentation-heading-spacing-scale));

    font-weight: 400;
    line-height: 1.6;

    & > p,
    & .MuiAlert-root {
      font-family: ${fontFamilies.roboto};
    }

    & > :is(p, ul, ol, blockquote),
    & .MuiAlert-root {
      font-size: 1rem;
    }

    & > h2.anchor {
      margin-block:
        calc(2rem * var(--documentation-heading-spacing-scale))
        calc(0.75rem * var(--documentation-heading-spacing-scale));
    }

    & > :is(h3, h4).anchor {
      font-weight: 500;
      margin-block-end: calc(0.5rem * var(--documentation-heading-spacing-scale));
    }

    & > h3.anchor {
      font-size: 1.5rem;
      margin-block-start: calc(1.5rem * var(--documentation-heading-spacing-scale));
    }

    & > h4.anchor {
      font-size: 1.25rem;
      margin-block-start: calc(1.25rem * var(--documentation-heading-spacing-scale));
    }

    & > :is(header, h1, h2, h3, h4) + :is(h2, h3, h4).anchor {
      margin-block-start: 0;
    }
  }

  ${getDocumentationTableCss(theme)}

  & .theme-doc-breadcrumbs:not(:has(.breadcrumbs__item--active)) {
    display: none;
  }

  & .theme-doc-breadcrumbs .breadcrumbs__item--active {
    --ifm-breadcrumb-item-background-active: transparent;
  }

  & .main-wrapper {
    margin-inline: auto;
    max-width: var(--documentation-max-width);
    width: 100%;
  }

  & .theme-doc-sidebar-container {
    border-inline-end: 0;
  }

  & .theme-doc-sidebar-container .menu {
    padding-inline-end: 1rem;
  }

  & .thin-scrollbar {
    --ifm-scrollbar-thumb-background-color: ${scrollbar.normal};
    --ifm-scrollbar-thumb-hover-background-color: ${scrollbar.hover};
    --ifm-scrollbar-track-background-color: transparent;

    scrollbar-color: ${scrollbar.normal} transparent;
  }

  & .theme-doc-toc-desktop .table-of-contents__left-border {
    border-inline-start: 0;
  }

  & .theme-doc-sidebar-menu {
    padding-bottom: 2rem;
  }

  & .theme-doc-sidebar-item-category-level-1:not(:first-of-type) {
    border-top: 1px solid ${theme.palette.divider};
    margin-top: 0.85rem;
    padding-top: 0.85rem;
  }

  & .theme-doc-sidebar-item-category-level-1:has(
    > .menu__list-item-collapsible > .menu__link:not(.menu__link--sublist)
  ) > .menu__list {
    min-block-size: max-content;
    padding-inline-start: 0;
  }

  & .menu__list-item-collapsible:has(> .menu__link:not([href], [role='button'])):hover {
    background-color: transparent;
  }

  & .theme-doc-sidebar-item-category-level-1
    > .menu__list-item-collapsible
    > .menu__link {
    background-color: transparent;
    color: ${theme.palette.text.secondary};
    cursor: default;
    font-size: 0.75rem;
    font-weight: ${theme.typography.fontWeightBold};
    text-transform: uppercase;
  }

  & .theme-doc-sidebar-item-category-level-2 > .menu__list {
    padding-inline-start: calc(
      var(--documentation-sidebar-icon-size) + var(--documentation-sidebar-icon-gap)
    );
  }

  & .menu__link--sublist-caret::after,
  & .menu__caret::before,
  & .theme-doc-toc-mobile > button::after {
    --ifm-menu-link-sublist-icon: url("data:image/svg+xml,${encodeURIComponent(
      ChevronUp.replace('currentColor', theme.palette.text.secondary),
    )}");
    --ifm-menu-link-sublist-icon-filter: none;

    background-repeat: no-repeat;
    background-size: 1rem;
  }

  & .menu__link[style*='--documentation-sidebar-icon']::before {
    content: '';
    flex: 0 0 var(--documentation-sidebar-icon-size);
    height: var(--documentation-sidebar-icon-size);
    margin-inline-end: var(--documentation-sidebar-icon-gap);
    width: var(--documentation-sidebar-icon-size);
  }

  & .menu__link[style*='--documentation-sidebar-icon']:not([data-brand-icon])::before {
    background-color: currentcolor;
    mask: var(--documentation-sidebar-icon) center / contain no-repeat;
  }

  & .menu__link[data-brand-icon]::before {
    background: var(--documentation-sidebar-icon) center / contain no-repeat;
  }

  ${externalLinkCss}

  & .documentation-sidebar-planned > .menu__link {
    align-items: start;
    color: ${theme.palette.text.secondary};
    column-gap: var(--documentation-sidebar-icon-gap);
    display: grid;
    grid-template-columns: var(--documentation-sidebar-icon-size) minmax(0, 1fr);
  }

  & .documentation-sidebar-planned > .menu__link::before {
    margin-inline-end: 0;
    margin-top: 0.15rem;
  }

  & .documentation-sidebar-planned > .menu__link::after {
    content: attr(data-roadmap-status);
    font-size: 0.8333em;
    grid-column: 2;
  }

  & .review-hero-vs {
    fill: ${theme.palette.error.main};
  }

  & .menu__link[data-roadmap-status='Ready']::after {
    color: ${theme.palette.success.dark};
  }

  & .menu__link[data-roadmap-status='Soon']::after {
    color: ${theme.palette.secondary.dark};
  }

  & .menu__link[data-roadmap-status='Under consideration']::after {
    color: ${theme.palette.warning.dark};
  }

  & .menu__link[data-roadmap-status='Probably never']::after {
    color: ${theme.palette.error.dark};
  }

  & .theme-doc-sidebar-item-link > .menu__link,
  & .theme-doc-sidebar-item-category .menu__link--sublist,
  & .theme-doc-toc-desktop .table-of-contents__link {
    font-size: calc(var(--documentation-article-font-size) * 0.875);
    font-weight: 400;
    line-height: 1.25;
  }

  & .theme-doc-sidebar-item-link > .menu__link--active {
    font-weight: 600;
  }

  ${getDocumentationBlogCss(theme)}

  ${getDocumentationContentsCss(theme)}

  ${getDocumentationNavbarCss(theme)}

  @media (scripting: none) {
    & [data-themed-gantt] {
      display: none;
    }
  }
  `;
});
