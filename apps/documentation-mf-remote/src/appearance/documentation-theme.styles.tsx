import { fontFamilies } from '@codegena/ui-theme';
import {
  getSiteHeaderCss,
  getSiteNavigationLinkCss,
} from '@codegena/ui-unified/branding';
import { createScrollbarColors } from '@codegena/ui-unified/scrolling';
import Box from '@mui/material/Box';
import { alpha, styled } from '@mui/material/styles';
import { ChevronUp, SquareArrowUpRightExit } from 'lucide-static';

import { getDocumentationContentsCss } from './documentation-contents.styles';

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

  & h1 {
    font-size: ${theme.typography.h1.fontSize};
    font-weight: ${theme.typography.h1.fontWeight};
    line-height: ${theme.typography.h1.lineHeight};
  }

  & h2 {
    font-size: ${theme.typography.h2.fontSize};
    font-weight: ${theme.typography.h2.fontWeight};
  }

  & main a {
    color: ${theme.palette.info.dark};
  }

  & .theme-doc-markdown {
    font-size: var(--documentation-article-font-size);
    font-weight: 400;
    line-height: 1.6;
  }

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

  & .documentation-sidebar-llms > .menu__link > svg {
    background-color: currentcolor;
    flex-shrink: 0;
    margin-inline: auto 0;
    mask: url("data:image/svg+xml,${encodeURIComponent(SquareArrowUpRightExit)}")
      center / contain no-repeat;

    use {
      display: none;
    }
  }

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

  & .theme-doc-sidebar-item-link > .menu__link {
    font-size: calc(var(--documentation-article-font-size) * 0.875);
    font-weight: 400;
    line-height: 1.25;
  }

  & .theme-doc-sidebar-item-link > .menu__link--active {
    font-weight: 600;
  }

  ${getDocumentationContentsCss(theme)}

  & .navbar__brand {
    margin-left: 0;
    padding: 0;
  }

  & .navbar__brand svg {
    width: 9.2rem;
  }

  & .navbar {
    ${getSiteHeaderCss(theme)}
    padding-inline: var(--ifm-navbar-padding-horizontal);
    transition: background-color 180ms ease, border-bottom-color 180ms ease;
  }

  & .navbar__inner {
    margin-inline: auto;
    max-width: var(--documentation-max-width);
  }

  &[data-header-scrolled='false'] .navbar {
    background-color: transparent;
    border-bottom-color: transparent;
  }

  /* A filtered navbar would confine its fixed drawer to the header height. */
  & .navbar::before {
    backdrop-filter: blur(4px);
    content: '';
    inset: 0;
    opacity: 1;
    pointer-events: none;
    position: absolute;
    transition: opacity 180ms ease;
    z-index: -1;
  }

  &[data-header-scrolled='false'] .navbar::before {
    opacity: 0;
  }

  @media (prefers-reduced-motion: reduce) {
    & .navbar,
    & .navbar::before {
      transition: none;
    }
  }

  & .navbar__link {
    ${getSiteNavigationLinkCss(theme)}
  }

  & .navbar__link:hover,
  & .navbar__link:focus-visible,
  & .navbar__link--active {
    color: ${theme.palette.info.dark};
  }

  & .navbar__link--active {
    text-decoration: underline;
    text-decoration-thickness: 2px;
    text-underline-offset: 0.4rem;
  }

  @media (width <= 900px) {
    & { --ifm-navbar-height: 68px; }
    & .navbar { height: 68px; }
  }
  `;
});
