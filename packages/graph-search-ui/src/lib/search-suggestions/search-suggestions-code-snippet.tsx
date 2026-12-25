import {
  ThemedScrollAreaStyles,
  useThemedScrollArea,
} from '@codegena/ui-unified/scrolling';
import { type ReactElement, useRef } from 'react';

import { SearchSuggestionsCodeGutter } from './search-suggestions-code-gutter';
import { SearchSuggestionsCodeLine } from './search-suggestions-code-line';
import {
  searchSuggestionsCodeSnippetClasses,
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
  const hostRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);

  useThemedScrollArea(hostRef, viewportRef);
  useRevealSearchSnippetMatch(viewportRef, snippet, query);

  return (
    <SearchSuggestionsCodeSnippetStyles
      className={searchSuggestionsCodeSnippetClasses.panel}
    >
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
      <ThemedScrollAreaStyles
        className={searchSuggestionsCodeSnippetClasses.host}
        ref={hostRef}
      >
        <div
          aria-label="Matching code excerpt"
          className={searchSuggestionsCodeSnippetClasses.viewport}
          ref={viewportRef}
          role="list"
        >
          {snippet.lines.map((line) => (
            <SearchSuggestionsCodeLine
              activeLineNumber={snippet.activeLineNumber}
              key={line.lineNumber}
              line={line}
              query={query}
            />
          ))}
        </div>
      </ThemedScrollAreaStyles>
    </SearchSuggestionsCodeSnippetStyles>
  );
}
