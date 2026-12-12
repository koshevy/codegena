import {
  ThemedScrollAreaStyles,
  useThemedScrollArea,
} from '@codegena/ui-unified/scrolling';
import Typography from '@mui/material/Typography';
import {
  type HTMLAttributes,
  type ReactElement,
  useCallback,
  useContext,
  useRef,
} from 'react';

import {
  SearchSuggestionsTruncationContext,
} from './search-suggestions-truncation-context';
import {
  searchSuggestionsClasses,
  SearchSuggestionsPaper,
} from './search-suggestions.styles';

const truncatedResultsMessage = [
  'Only part of found items are shown.',
  'Continue typing to refine result.',
].join(' ');

export function SearchSuggestions({
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>): ReactElement {
  const isTruncated = useContext(SearchSuggestionsTruncationContext);
  const hostRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLUListElement>(null);
  const setHostRef = useCallback((host: HTMLDivElement | null): void => {
    hostRef.current = host;
    viewportRef.current = host?.querySelector('ul[role="listbox"]') ?? null;
  }, []);

  useThemedScrollArea(hostRef, viewportRef);

  const renderedNotice = isTruncated && (
    <Typography
      aria-label={truncatedResultsMessage}
      aria-live="polite"
      className={searchSuggestionsClasses.notice}
      role="status"
      variant="caption"
    >
      {truncatedResultsMessage}
    </Typography>
  );

  return (
    <SearchSuggestionsPaper {...props}>
      {renderedNotice}
      <ThemedScrollAreaStyles ref={setHostRef}>
        {children}
      </ThemedScrollAreaStyles>
    </SearchSuggestionsPaper>
  );
}
