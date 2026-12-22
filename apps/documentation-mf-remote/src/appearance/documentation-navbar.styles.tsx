import {
  getSiteHeaderCss,
  getSiteNavigationLinkCss,
} from '@codegena/ui-unified/branding';
import type { Theme } from '@mui/material/styles';

// language=postcss
export function getDocumentationNavbarCss(theme: Theme): string {
  return `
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

    @media (scripting: none) {
      background-color: var(--docs-startup-canvas);
    }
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
    letter-spacing: normal;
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
}
