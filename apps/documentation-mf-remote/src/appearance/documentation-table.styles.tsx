import type { Theme } from '@mui/material/styles';

import { getDocumentationSurfaceGradient } from './documentation-surface-gradient';

// language=postcss
export function getDocumentationTableCss(theme: Theme): string {
  return `
  & .theme-doc-markdown table {
    --ifm-table-border-width: 0;
    --ifm-table-cell-padding: 0.5rem 0.75rem;

    border: 1px solid ${theme.palette.divider};
    border-radius: 0.25rem;
    max-width: 100%;
    width: fit-content;

    thead {
      background: ${getDocumentationSurfaceGradient(theme, 0.25)};
    }

    thead tr {
      border-bottom: 0;
    }

    tr > * + * {
      border-inline-start: 1px solid ${theme.palette.divider};
    }
  }
  `;
}
