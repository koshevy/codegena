```typescript
import { GraphPayloadMiniSearch, VisitHistory } from '@codegena/graph-search-core';

const history = new VisitHistory(graph, ownerSpecId);
history.start();

const search = new GraphPayloadMiniSearch(graph, history, {
  sourceSpecification: { fileName: 'schema.jsonc', text: sourceText },
});

const { suggestions, isTruncated } = search.getSearchSuggestions('ApiRequest');
```
