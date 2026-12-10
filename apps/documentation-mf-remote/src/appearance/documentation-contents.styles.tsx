import type { Theme } from '@mui/material/styles';

// language=postcss
export function getDocumentationContentsCss(theme: Theme): string {
  return `
  & .table-of-contents__link {
    font-size: var(--documentation-article-font-size);
  }

  & .theme-doc-toc-desktop .table-of-contents__link {
    color: ${theme.palette.text.secondary};
    position: relative;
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
`;
}
