import { ThemedScrollAreaStyles } from '@codegena/ui-unified/scrolling';
import Box from '@mui/material/Box';
import { alpha, styled } from '@mui/material/styles';

// language=postcss
export const SearchSuggestionsCodeSnippetHostStyles = styled(
  ThemedScrollAreaStyles,
)(() => `
  & {
    grid-column: 1 / -1;
    height: auto;
    max-width: 100%;
  }

  &[data-separate-gutter='true'] {
    grid-column: auto;
    min-width: 0;
  }
`);

const codeFontFamily = '\'JetBrains Mono\', monospace';
const codeLineHeight = '1.3rem';
const gutterDividerStyle = (color: string): string => `
  align-self: stretch;
  border-inline-end: 1px solid ${color};
  margin-inline: 0.375rem 0.5rem;
`;

const lineNumberWidth = '3rem';

export const searchSuggestionsCodeSnippetClasses = {
  accessibleLineNumber: 'SearchSuggestionsCodeSnippet__accessibleLineNumber',
  active: 'SearchSuggestionsCodeSnippet__active',
  content: 'SearchSuggestionsCodeSnippet__content',
  divider: 'SearchSuggestionsCodeSnippet__divider',
  gutter: 'SearchSuggestionsCodeSnippet__gutter',
  gutterColumn: 'SearchSuggestionsCodeSnippet__gutterColumn',
  line: 'SearchSuggestionsCodeSnippet__line',
  lineNumber: 'SearchSuggestionsCodeSnippet__lineNumber',
  panel: 'SearchSuggestionsCodeSnippet__panel',
};

// language=postcss
export const SearchSuggestionsCodeSnippetStyles = styled(Box)(({ theme }) => `
  & {
    background: ${alpha(theme.palette.text.primary, 0.04)};
    border-radius: ${theme.shape.borderRadius}px;
    font-family: ${codeFontFamily};
    font-size: ${theme.typography.caption.fontSize};
    max-width: 100%;
    overflow: auto hidden;
    padding: ${theme.spacing(0.35, 0)};
  }

  & .${searchSuggestionsCodeSnippetClasses.line} {
    display: flex;
    line-height: ${codeLineHeight};
    min-width: max-content;
    padding: ${theme.spacing(0, 0.5)};
    white-space: pre;
  }

  & .${searchSuggestionsCodeSnippetClasses.active} {
    background: ${alpha(theme.palette.text.primary, 0.1)};
  }

  & .${searchSuggestionsCodeSnippetClasses.gutter} {
    background: ${theme.palette.background.paper};
    display: flex;
    left: 0;
    position: sticky;
    z-index: 1;
  }

  & .${searchSuggestionsCodeSnippetClasses.active}
    .${searchSuggestionsCodeSnippetClasses.gutter} {
    background: color-mix(
      in srgb,
      ${theme.palette.text.primary} 10%,
      ${theme.palette.background.paper}
    );
  }

  & .${searchSuggestionsCodeSnippetClasses.lineNumber} {
    color: ${theme.palette.text.secondary};
    flex: 0 0 ${lineNumberWidth};
    text-align: right;
  }

  & .${searchSuggestionsCodeSnippetClasses.accessibleLineNumber} {
    clip-path: inset(50%);
    height: 1px;
    overflow: hidden;
    position: absolute;
    white-space: nowrap;
    width: 1px;
  }

  & .${searchSuggestionsCodeSnippetClasses.divider} {
    ${gutterDividerStyle(theme.palette.text.secondary)}
  }
`);

// language=postcss
export const SearchSuggestionsCodeSnippetPanelStyles = styled(Box)(({ theme }) => `
  & { display: contents; }

  &[data-separate-gutter='true'] {
    border-radius: ${theme.shape.borderRadius}px;
    display: grid;
    grid-column: 1 / -1;
    grid-template-columns: max-content minmax(0, 1fr);
    overflow: hidden;
    padding-block: ${theme.spacing(0.35)};
  }

  & .${searchSuggestionsCodeSnippetClasses.gutterColumn} {
    background: ${alpha(theme.palette.text.primary, 0.04)};
    color: ${alpha(theme.palette.text.primary, 0.68)};
    font-family: ${codeFontFamily};
    font-size: ${theme.typography.caption.fontSize};
  }

  & .${searchSuggestionsCodeSnippetClasses.gutterColumn}
    .${searchSuggestionsCodeSnippetClasses.gutter} {
    display: flex;
    line-height: ${codeLineHeight};
    padding-inline-start: ${theme.spacing(0.5)};
  }

  & .${searchSuggestionsCodeSnippetClasses.gutterColumn}
    .${searchSuggestionsCodeSnippetClasses.active} {
    background: ${alpha(theme.palette.text.primary, 0.1)};
  }

  & .${searchSuggestionsCodeSnippetClasses.gutterColumn}
    .${searchSuggestionsCodeSnippetClasses.lineNumber} {
    text-align: right;
    width: ${lineNumberWidth};
  }

  & .${searchSuggestionsCodeSnippetClasses.gutterColumn}
    .${searchSuggestionsCodeSnippetClasses.divider} {
    ${gutterDividerStyle('currentColor')}
  }

  &[data-separate-gutter='true'] .${searchSuggestionsCodeSnippetClasses.content} {
    min-width: max-content;
  }

  &[data-separate-gutter='true'] [aria-label='Matching code excerpt'] {
    border-radius: 0;
    padding-block: 0;
  }
`);
