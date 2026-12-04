import clsx from 'clsx';
import type { ReactElement } from 'react';

import { renderHighlightedText } from './render-highlighted-text';
import { SearchSuggestionsCodeGutter } from './search-suggestions-code-gutter';
import {
  searchSuggestionsCodeSnippetClasses,
} from './search-suggestions-code-snippet.styles';
import type { SearchSuggestionsCodeLineData } from './search-suggestions-item.props';

interface SearchSuggestionsCodeLineProps {
  activeLineNumber: number;
  line: SearchSuggestionsCodeLineData;
  query: string;
  showGutter: boolean;
}

export function SearchSuggestionsCodeLine({
  activeLineNumber,
  line,
  query,
  showGutter,
}: SearchSuggestionsCodeLineProps): ReactElement {
  const renderedLineNumber = (
    <span className={searchSuggestionsCodeSnippetClasses.accessibleLineNumber}>
      Line {line.lineNumber}.
    </span>
  );
  const renderedGutter = showGutter
    ? <SearchSuggestionsCodeGutter lineNumber={line.lineNumber} />
    : renderedLineNumber;

  return (
    <span
      className={clsx({
        [searchSuggestionsCodeSnippetClasses.line]: true,
        [searchSuggestionsCodeSnippetClasses.active]: (
          line.lineNumber === activeLineNumber
        ),
      })}
      role="listitem"
    >
      {renderedGutter}
      <span className={searchSuggestionsCodeSnippetClasses.content}>
        {renderHighlightedText(line.content, query)}
      </span>
    </span>
  );
}
