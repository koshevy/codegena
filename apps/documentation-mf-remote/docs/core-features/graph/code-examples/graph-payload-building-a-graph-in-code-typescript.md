```typescript
import { convertSourceToGraph } from '@codegena/graph-core/conversion';
import { TypescriptParserVisitor } from '@codegena/oas3-typescript';

const graph = await convertSourceToGraph(
  { sourceFileId: 'api.json', sourceText },
  [new TypescriptParserVisitor()],
);
```
