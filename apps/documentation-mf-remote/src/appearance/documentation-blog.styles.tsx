import type { Theme } from '@mui/material/styles';
import { ArrowRight, FileText } from 'lucide-static';

const postIcon = `url("data:image/svg+xml,${encodeURIComponent(FileText)}")`;
const arrowIcon = `url("data:image/svg+xml,${encodeURIComponent(ArrowRight)}")`;

// language=postcss
export function getDocumentationBlogCss(theme: Theme): string {
  const { action, divider, info, text } = theme.palette;

  return `
  .plugin-blog & .main-wrapper {
    --ifm-link-hover-color: ${info.dark};

    & > .container {
      max-width: none;
    }

    @media (width > 996px) {
      & aside.col {
        --ifm-col-width: var(--doc-sidebar-width, 300px);
        padding-inline-start: 0.5rem;
      }

      & main.col--7 {
        --ifm-col-width: calc((100% - var(--doc-sidebar-width, 300px)) * 0.75);
      }

      & main + .col {
        flex: 1;
        max-width: none;
      }
    }

    & aside nav {
      & > div:first-of-type,
      & h3 {
        color: ${text.secondary};
        font-size: 0.75rem;
        font-weight: 600;
        letter-spacing: 0.06em;
        padding-inline: 0.75rem;
        text-transform: uppercase;
      }

      & h3 {
        border-top: 1px solid ${divider};
        margin: 1rem 0 0.5rem;
        padding-top: 1rem;
      }

      & li {
        margin-top: 0.25rem;
      }

      & a {
        align-items: center;
        border-radius: 0.25rem;
        color: ${text.primary};
        display: flex;
        font-size: calc(var(--documentation-article-font-size) * 0.875);
        font-weight: 400;
        gap: var(--documentation-sidebar-icon-gap);
        line-height: 1.25;
        padding-block: var(--ifm-menu-link-padding-vertical);
        padding-inline: var(--ifm-menu-link-padding-horizontal);
        text-decoration: none;
      }

      & a::before {
        background-color: currentcolor;
        content: '';
        flex: 0 0 var(--documentation-sidebar-icon-size);
        height: var(--documentation-sidebar-icon-size);
        mask: ${postIcon} center / contain no-repeat;
      }

      & a[aria-current='page'],
      & a:focus-visible {
        background-color: var(--ifm-menu-color-background-active);
        color: ${info.dark};
        font-weight: 600;
        outline-offset: -2px;
      }

      @media (hover: hover) {
        & a:hover {
          background-color: var(--ifm-menu-color-background-hover);
          color: ${info.dark};
        }
      }
    }

    & main > h1 {
      border-bottom: 1px solid ${divider};
      margin-bottom: 1.75rem;
      padding-bottom: 1rem;
    }

    & main > h1:has(+ article) {
      /* Align the visible edge of the capital B with the text below. */
      text-indent: -0.08em;
    }

    & article > header :is(h1, h2) {
      text-wrap: balance;
    }

    & article > header {
      margin-bottom: 1rem;
    }

    & article > header > div:has(time) {
      color: ${text.secondary};
      font-size: 0.875rem;
    }

    & section > ul:has(.avatar) {
      padding-inline-start: 0;
    }

    & .avatar__intro {
      align-items: center;
      flex-flow: row wrap;
      gap: 0.25rem 0.75rem;
      justify-content: flex-start;
    }

    & .avatar__name span[translate='no'] {
      font-size: 0.9375rem;
      font-weight: 500;
    }

    & .avatar__intro .MuiIconButton-root {
      color: ${text.secondary};
      font-size: 1.125rem;
      height: 2.25rem;
      width: 2.25rem;
    }

    & .avatar__intro .MuiIconButton-root:is(:hover, :focus-visible) {
      background-color: ${action.hover};
      color: ${info.dark};
    }

    & article > footer.row {
      margin-top: 1.25rem;
    }

    & article > footer .text--right {
      display: flex;
    }

    & article > footer .text--right a {
      align-items: center;
      border-bottom: 2px solid currentcolor;
      display: inline-flex;
      gap: 0.625rem;
      min-height: 2.75rem;
      text-decoration: none;
    }

    & article > footer .text--right a::after {
      background-color: currentcolor;
      content: '';
      height: 1.125rem;
      mask: ${arrowIcon} center / contain no-repeat;
      width: 1.125rem;
    }

    & article > footer .text--right a:is(:hover, :focus-visible) {
      color: ${text.primary};
    }
  }
  `;
}
