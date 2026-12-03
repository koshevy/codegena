import { useThemedScrollArea } from '@codegena/ui-unified/scrolling';
import useMediaQuery from '@mui/material/useMediaQuery';
import { type ReactElement, useRef } from 'react';

import { SearchSuggestionsCodeGutter } from './search-suggestions-code-gutter';
import { SearchSuggestionsCodeLine } from './search-suggestions-code-line';
import {
  searchSuggestionsCodeSnippetClasses,
  SearchSuggestionsCodeSnippetHostStyles,
  SearchSuggestionsCodeSnippetPanelStyles,
  SearchSuggestionsCodeSnippetStyles,
} from './search-suggestions-code-snippet.styles';
import type {
  SearchSuggestionsCodeSnippet as CodeSnippet,
} from './search-suggestions-item.props';
import { useRevealSearchSnippetMatch } from './use-reveal-search-snippet-match';

interface SearchSuggestionsCodeSnippetProps {
  query: string;
  snippet: CodeSnippet;
}

export function SearchSuggestionsCodeSnippet({
  query,
  snippet,
}: SearchSuggestionsCodeSnippetProps): ReactElement {
  const hasSeparateGutter = useMediaQuery('(hover: none) and (pointer: coarse)');
  const hostRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);

  useThemedScrollArea(hostRef, viewportRef);
  useRevealSearchSnippetMatch(viewportRef, snippet, query);

  const renderedExcerpt = (
    <SearchSuggestionsCodeSnippetHostStyles
      data-separate-gutter={hasSeparateGutter || undefined}
      ref={hostRef}
    >
      <SearchSuggestionsCodeSnippetStyles
        aria-label="Matching code excerpt"
        ref={viewportRef}
        role="list"
      >
        {snippet.lines.map((line) => (
          <SearchSuggestionsCodeLine
            activeLineNumber={snippet.activeLineNumber}
            key={line.lineNumber}
            line={line}
            query={query}
            showGutter={!hasSeparateGutter}
          />
        ))}
      </SearchSuggestionsCodeSnippetStyles>
    </SearchSuggestionsCodeSnippetHostStyles>
  );

  const renderedGutters = hasSeparateGutter && (
    <div
      aria-hidden
      className={searchSuggestionsCodeSnippetClasses.gutterColumn}
    >
      {snippet.lines.map(({ lineNumber }) => (
        <SearchSuggestionsCodeGutter
          isActive={lineNumber === snippet.activeLineNumber}
          key={lineNumber}
          lineNumber={lineNumber}
        />
      ))}
    </div>
  );

  return (
    <SearchSuggestionsCodeSnippetPanelStyles
      className={searchSuggestionsCodeSnippetClasses.panel}
      data-separate-gutter={hasSeparateGutter || undefined}
    >
      {renderedGutters}
      {renderedExcerpt}
    </SearchSuggestionsCodeSnippetPanelStyles>
  );
}
