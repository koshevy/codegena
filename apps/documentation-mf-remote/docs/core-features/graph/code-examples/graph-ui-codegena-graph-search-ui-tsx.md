```tsx
import {
  GraphSearch,
  SearchSuggestionsSourceProvider,
  type SearchSuggestionsSource,
} from '@codegena/graph-search-ui';

const source: SearchSuggestionsSource = (query) => search.getSearchSuggestions(query);

<SearchSuggestionsSourceProvider source={source}>
  <GraphSearch onAutocompleteSelect={(item) => revealItem(item)} />
</SearchSuggestionsSourceProvider>;
```
