import clsx from 'clsx';
import type { ReactElement } from 'react';

import {
  searchSuggestionsCodeSnippetClasses,
} from './search-suggestions-code-snippet.styles';

interface SearchSuggestionsCodeGutterProps {
  isActive?: boolean;
  lineNumber: number;
}

export function SearchSuggestionsCodeGutter({
  isActive,
  lineNumber,
}: SearchSuggestionsCodeGutterProps): ReactElement {
  return (
    <span
      className={clsx(
        searchSuggestionsCodeSnippetClasses.gutter,
        isActive && searchSuggestionsCodeSnippetClasses.active,
      )}
    >
      <span className={searchSuggestionsCodeSnippetClasses.lineNumber}>
        {lineNumber}
      </span>
      <span
        aria-hidden
        className={searchSuggestionsCodeSnippetClasses.divider}
      />
    </span>
  );
}
