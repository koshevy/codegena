import Box from '@mui/material/Box';
import { alpha, styled } from '@mui/material/styles';

export const searchSuggestionsCodeSnippetClasses = {
  accessibleLineNumber: 'SearchSuggestionsCodeSnippet__accessibleLineNumber',
  active: 'SearchSuggestionsCodeSnippet__active',
  content: 'SearchSuggestionsCodeSnippet__content',
  divider: 'SearchSuggestionsCodeSnippet__divider',
  gutter: 'SearchSuggestionsCodeSnippet__gutter',
  gutterColumn: 'SearchSuggestionsCodeSnippet__gutterColumn',
  host: 'SearchSuggestionsCodeSnippet__host',
  line: 'SearchSuggestionsCodeSnippet__line',
  lineNumber: 'SearchSuggestionsCodeSnippet__lineNumber',
  panel: 'SearchSuggestionsCodeSnippet__panel',
  viewport: 'SearchSuggestionsCodeSnippet__viewport',
};

// language=postcss
export const SearchSuggestionsCodeSnippetStyles = styled(Box)(({ theme }) => `
  & {
    border-radius: ${theme.shape.borderRadius}px;
    display: grid;
    grid-column: 1 / -1;
    grid-template-columns: max-content minmax(0, 1fr);
    overflow: hidden;
    padding-block: ${theme.spacing(0.35)};
  }

  & .${searchSuggestionsCodeSnippetClasses.host} {
    height: auto;
  }

  & :is(
    .${searchSuggestionsCodeSnippetClasses.gutterColumn},
    .${searchSuggestionsCodeSnippetClasses.viewport}
  ) {
    background: ${alpha(theme.palette.text.primary, 0.04)};
    font-family: 'JetBrains Mono', monospace;
    font-size: ${theme.typography.caption.fontSize};
  }

  & .${searchSuggestionsCodeSnippetClasses.viewport} {
    overflow: auto hidden;
  }

  & :is(
    .${searchSuggestionsCodeSnippetClasses.gutter},
    .${searchSuggestionsCodeSnippetClasses.line}
  ) {
    display: flex;
    line-height: 1.3rem;
    padding-inline-start: ${theme.spacing(0.5)};
  }

  & .${searchSuggestionsCodeSnippetClasses.line} {
    min-width: max-content;
    padding-inline-end: ${theme.spacing(0.5)};
    white-space: pre;
  }

  & .${searchSuggestionsCodeSnippetClasses.active} {
    background: ${alpha(theme.palette.text.primary, 0.1)};
  }

  & .${searchSuggestionsCodeSnippetClasses.gutterColumn} {
    color: ${alpha(theme.palette.text.primary, 0.68)};
  }

  & .${searchSuggestionsCodeSnippetClasses.lineNumber} {
    text-align: right;
    width: 3rem;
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
    align-self: stretch;
    border-inline-end: 1px solid currentcolor;
    margin-inline: 0.375rem 0.5rem;
  }

  & .${searchSuggestionsCodeSnippetClasses.content} {
    min-width: max-content;
  }
`);
