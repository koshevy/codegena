import type { Theme } from '@mui/material/styles';

// language=postcss
export const getDocumentationContentsCss = (theme: Theme): string => `
  & .table-of-contents__link {
    font-size: var(--documentation-article-font-size);
  }

  & .theme-doc-toc-desktop .table-of-contents__link {
    color: ${theme.palette.text.secondary};
    position: relative;
  }

  html[class~='docs-doc-id-guide/ui-playground/work-locally']
    & .theme-doc-toc-desktop .table-of-contents ul {
    padding-inline-start: 0;
  }

  & .theme-doc-toc-desktop .table-of-contents__link:hover,
  & .theme-doc-toc-desktop .table-of-contents__link--active {
    color: ${theme.palette.info.dark};
  }

  & .theme-doc-toc-desktop .table-of-contents__link--active::before {
    border-inline-start: 2px solid currentcolor;
    content: '';
    inset-block: 0.2em;
    inset-inline-start: -0.625rem;
    position: absolute;
  }

  .overflow-x-hidden {
    overflow-x: hidden;
  }

  .no-wrap {
    margin-left: -1rem;
    margin-right: -1rem;
    padding-left: 1rem;
    padding-right: 1rem;
    white-space: nowrap;
    word-break: keep-all;
    overflow-x: auto;
  }
`;
