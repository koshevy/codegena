import { fontFamilies } from '@codegena/ui-theme';
import { styled, type Theme } from '@mui/material/styles';

// language=postcss
export function getDocsInlineCodeCss(theme: Theme): string {
  return `
    background-color: ${theme.palette.action.hover};
    border: 0;
    border-radius: 0.35rem;
    box-decoration-break: clone;
    box-shadow: 0 0 1.5px rgb(0 0 0 / 20%);
    color: ${theme.palette.text.primary};
    font-family: ${fontFamilies.mono};
    font-size: 0.9em;
    overflow-wrap: anywhere;
    padding: 0.12em 0.35em;
  `;
}

// language=postcss
export const DocsInlineCode = styled('code')(({ theme }) => `
  &:not(pre code) {
    ${getDocsInlineCodeCss(theme)}
  }
`);
