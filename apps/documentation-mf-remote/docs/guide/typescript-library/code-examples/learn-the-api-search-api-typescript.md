```typescript
import { GraphPayloadMiniSearch, VisitHistory } from '@codegena/graph-search-core';

// graph from the Graph view example above
const search = new GraphPayloadMiniSearch(graph, new VisitHistory(graph, 'api'));
const { suggestions } = search.getSearchSuggestions('Pet');
// [{ kind: 'declaration', title: 'Pet', sourceLocation: { fileName: 'api.json', line: 88, col: 14 }, ... }]

search.dispose();
```
